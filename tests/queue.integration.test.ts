import { type } from 'arktype'
import { QueueEvents } from 'bullmq'
import { GenericContainer } from 'testcontainers'
import type { StartedTestContainer } from 'testcontainers'
import { afterAll, beforeAll, expect, test } from 'vite-plus/test'

import { defineQueue } from '../src/index'

const welcome = defineQueue({
  name: 'welcome',
  jobs: {
    greet: { input: type({ name: 'string.trim' }), output: type('string') },
  },
})

let redis: StartedTestContainer
let producer: ReturnType<typeof welcome.createQueue>
let worker: ReturnType<typeof welcome.createWorker>
let events: QueueEvents

beforeAll(async () => {
  redis = await new GenericContainer('redis:7.4-alpine').withExposedPorts(6379).start()
  const connection = { host: redis.getHost(), port: redis.getMappedPort(6379) }
  producer = welcome.createQueue({ connection })
  events = new QueueEvents(welcome.name, { connection })
  worker = welcome.createWorker(
    {
      greet(job) {
        if (job.data.name === 'Retry' && job.attemptsMade === 0) {
          throw new Error('Temporary failure')
        }
        return `Hello, ${job.data.name}!`
      },
    },
    { connection },
  )
  await Promise.all([
    producer.queue.waitUntilReady(),
    events.waitUntilReady(),
    worker.waitUntilReady(),
  ])
}, 120_000)

afterAll(async () => {
  try {
    await Promise.all([worker?.close(), events?.close(), producer?.queue.close()])
  } finally {
    await redis?.stop()
  }
}, 30_000)

test('stores the original payload and gives the handler the transformed input', async () => {
  const job = await producer.add('greet', { name: ' Ada ' })

  await expect(job.waitUntilFinished(events, 4000)).resolves.toBe('Hello, Ada!')
  await expect(producer.queue.getJob(job.id!)).resolves.toMatchObject({ data: { name: ' Ada ' } })
})

test.each([
  ['greet', { name: 42 }, '(worker): name:'],
  ['missing', { name: 'Ada' }, '(worker): Unknown job name'],
] as const)('fails invalid raw job %s without retrying', async (name, data, reason) => {
  const job = await producer.queue.add(name, data, { attempts: 3 })

  await expect(job.waitUntilFinished(events, 4000)).rejects.toThrow(reason)
  await expect(producer.queue.getJob(job.id!)).resolves.toMatchObject({ attemptsMade: 1 })
})

test('retries ordinary handler failures according to the job options', async () => {
  const job = await producer.add('greet', { name: 'Retry' }, { attempts: 2 })

  await expect(job.waitUntilFinished(events, 4000)).resolves.toBe('Hello, Retry!')
  await expect(producer.queue.getJob(job.id!)).resolves.toMatchObject({ attemptsMade: 2 })
})
