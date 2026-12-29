---
title: Quickstart
description: Install Castle and run your first typed BullMQ job with Redis.
---

Castle gives your BullMQ producer and worker one shared definition for job names, inputs, and
results. BullMQ still stores and runs the jobs. Castle adds TypeScript types and checks job inputs
on both sides of Redis.

## Install

```npm
npm install castlemq@rc arktype bullmq
```

ArkType supplies the schemas in this example. You can use any Standard Schema v1 validator such as
Zod, Valibot, etc. Install BullMQ directly if you import its APIs, such as `QueueEvents` below.

## Run your first job

```ts
import { type } from 'arktype'
import { QueueEvents } from 'bullmq'
import { defineQueue } from 'castlejs'

const welcome = defineQueue({
  name: 'welcome',
  jobs: {
    greet: {
      input: type({ name: 'string.trim' }),
      output: type('string'),
    },
  },
})

const connection = { host: '127.0.0.1', port: 6379 }
const { add, queue } = welcome.createQueue({ connection })
const events = new QueueEvents(welcome.name, { connection })
const worker = welcome.createWorker({ greet: (job) => `Hello, ${job.data.name}!` }, { connection })

try {
  await events.waitUntilReady()
  const job = await add('greet', { name: ' Ada ' })
  console.log(await job.waitUntilFinished(events, 5_000))
} finally {
  await Promise.all([worker.close(), events.close(), queue.close()])
}
```
