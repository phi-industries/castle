---
title: API reference
description: Look up Castle's queue definition, producer and worker methods, and validation error.
---

## `defineQueue({ name, jobs })`

Import `defineQueue` from `castlejs`. Pass the BullMQ queue `name` and a `jobs` object keyed by job
name. Each job takes an `input` and an `output` Standard Schema v1 schema. The definition returns
`name`, `createQueue`, and `createWorker`. Defining it does not open a Redis connection.

## `createQueue(options)`

Accepts BullMQ `QueueOptions` and returns `{ add, queue }`. Use `queue` for BullMQ operations such
as `queue.close()`.

### `add(name, input, options?)`

Enqueues a job after validation and resolves to the BullMQ `Job`. The job name determines the
accepted input and the type of its result. The optional third argument is BullMQ `JobsOptions`, so
you can set a delay, attempts, or backoff per job.

```ts
await add('greet', { name: 'Ada' }, { attempts: 3 })
```

## `createWorker(handlers, options)`

Pass one handler per job name and BullMQ `WorkerOptions`. Castle returns a BullMQ `Worker`. A
handler receives the BullMQ job with validated `job.data`, and can also accept the optional lock
token and abort signal from BullMQ. A handler can return a value or a promise of the type declared
by its output schema. The handler's job type omits `updateData` because `job.data` can differ from
the stored input after a schema transform.

Use the returned worker's BullMQ methods to listen for events, pause processing, or close the
worker. Close the worker and any queue or event instances you created during shutdown.

## `JobValidationError`

Import `JobValidationError` from `castlejs` to distinguish invalid enqueue requests from other
errors. It exposes `queueName`, `jobName`, `side` (`'producer'` or `'worker'`), and `issues` (the
validation messages and any paths supplied by the schema). On the worker side, Castle wraps it as
the cause of BullMQ's `UnrecoverableError` so the invalid job does not retry.

See [job validation](./job-validation.md) for the runtime behavior behind these types.
