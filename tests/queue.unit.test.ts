import { type } from 'arktype'
import type { Job } from 'bullmq'
import { beforeEach, expect, expectTypeOf, test, vi } from 'vite-plus/test'

import { defineQueue, JobValidationError } from '../src/index'

const enqueue = vi.hoisted(() => vi.fn())
vi.mock('bullmq', () => ({
  Queue: class {
    add = enqueue
  },
}))

const welcome = defineQueue({
  name: 'welcome',
  jobs: {
    greet: { input: type({ name: 'string.trim' }), output: type('string') },
    count: { input: type({ amount: 'number' }), output: type('number') },
  },
})

const options = { connection: { host: 'unused', port: 6379 } }

beforeEach(() => {
  enqueue.mockClear()
})

test('validates input without replacing the original payload or job options', async () => {
  const { add } = welcome.createQueue(options)

  await add('greet', { name: ' Ada ' }, { attempts: 3 })

  expect(enqueue).toHaveBeenCalledExactlyOnceWith('greet', { name: ' Ada ' }, { attempts: 3 })
})

test('rejects invalid input with producer validation details before enqueueing', async () => {
  const { add } = welcome.createQueue(options)
  const result = add('greet', { name: 42 } as unknown as { name: string })

  await expect(result).rejects.toBeInstanceOf(JobValidationError)
  await expect(result).rejects.toMatchObject({
    queueName: 'welcome',
    jobName: 'greet',
    side: 'producer',
    issues: [expect.objectContaining({ path: ['name'] })],
    message: expect.stringContaining('(producer): name:'),
  })
  expect(enqueue).not.toHaveBeenCalled()
})

test('rejects inherited properties as job names before enqueueing', async () => {
  const { add } = welcome.createQueue(options)

  await expect(add('toString' as 'greet', { name: 'Ada' })).rejects.toMatchObject({
    name: 'JobValidationError',
    jobName: 'toString',
    issues: [{ message: 'Unknown job name' }],
  })
  expect(enqueue).not.toHaveBeenCalled()
})

test('types enqueue arguments and results by job name', () => {
  const { add } = welcome.createQueue(options)

  expectTypeOf<['greet', { name: string }]>().toExtend<Parameters<typeof add>>()
  expectTypeOf<['greet', { amount: number }]>().not.toExtend<Parameters<typeof add>>()
  expectTypeOf(add<['count', { amount: number }]>).returns.resolves.toEqualTypeOf<
    Job<{ amount: number }, number, 'count'>
  >()
})
