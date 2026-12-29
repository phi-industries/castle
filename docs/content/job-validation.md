---
title: Job validation
description:
  Understand what Castle stores in Redis, what handlers receive, and which failures retry.
---

## Send JSON-safe input

Castle validates the payload in `add()` and passes the original payload to BullMQ. It does not store
the value returned by the schema. For example, if your input schema converts an ISO date string into
a `Date`, pass the string to `add()`. Redis stores the string, and the worker runs the schema again
so the handler receives a `Date` in `job.data`.

Keep input schemas predictable and free of side effects. They can run at enqueue time and again on
every processing attempt. When producers and workers run in separate processes, share the queue
definition and use the same Redis connection settings and BullMQ prefix.

## Handle validation failures

| Where it fails | What Castle does                                                                                                                      |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Producer       | `add()` rejects with `JobValidationError` for invalid input or an unknown job name. Castle does not enqueue the job.                  |
| Worker         | Invalid input or an unknown name from Redis fails the job before the handler runs. BullMQ does not retry it, even if attempts remain. |
| Handler        | Errors thrown by the handler follow BullMQ's normal retry settings, such as `attempts` and `backoff`.                                 |

The producer check runs through Castle's `add()`. Calling the underlying `queue.add()` directly
bypasses that check. The worker still checks jobs it reads from Redis, including those enqueued by
other producers.

## Validate results when you need to

The `output` schema tells TypeScript what each handler should return. Castle does not run the output
schema at runtime. If a handler returns data from an untrusted service, validate it inside the
handler before returning it.
