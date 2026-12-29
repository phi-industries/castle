<p align="center">
  <img src=".github/assets/logo.svg" alt="Castle" width="400" />
</p>

<p align="center">
  <strong>A type-safe BullMQ library</strong><br />
  One shared definition for job names, input validation, and handler result types.
</p>

Castle gives your BullMQ producer and worker one shared definition for job names, inputs, and
results. BullMQ still stores and runs the jobs. Castle adds TypeScript types and checks job inputs
on both sides of Redis.

Read the full guides and API reference at [castle.byphi.work](https://castle.byphi.work).

## Features

- **One shared definition.** Describe each job's `input` and `output` schemas once, then create the
  producer and worker from the same `defineQueue` call.
- **Typed jobs by name.** `add()` accepts only known job names with matching inputs and returns a
  BullMQ `Job` typed with that job's input and output.
- **Validation on both sides of Redis.** Inputs are checked before enqueueing and again before the
  worker handler runs, using any Standard Schema v1 validator such as ArkType, Zod, or Valibot.
- **Predictable failures and BullMQ access.** Producer validation rejects with `JobValidationError`
  before enqueueing, worker validation fails without retrying, and handler errors follow BullMQ's
  retry options. `createQueue` and `createWorker` return BullMQ `Queue` and `Worker` instances.

## Install

```sh
npm install castlejs arktype bullmq
```

Use any Standard Schema v1 validator, such as ArkType, Zod, or Valibot. Install `bullmq` directly if
you import its APIs.

## License

Released under the [MIT](LICENSE) license.
