import type { StandardSchemaV1 } from '@standard-schema/spec'
import { Queue, UnrecoverableError, Worker } from 'bullmq'
import type { Job, JobsOptions, QueueOptions, WorkerOptions } from 'bullmq'

type JobSchemas = Record<string, { input: StandardSchemaV1; output: StandardSchemaV1 }>
type JobName<Jobs> = Extract<keyof Jobs, string>
type InferInput<Schema extends StandardSchemaV1> = 'types' extends keyof Schema['~standard']
  ? StandardSchemaV1.InferInput<Schema>
  : unknown
type InferOutput<Schema extends StandardSchemaV1> = 'types' extends keyof Schema['~standard']
  ? StandardSchemaV1.InferOutput<Schema>
  : unknown

type AddArgs<Jobs extends JobSchemas> = {
  [Name in JobName<Jobs>]: [
    name: Name,
    input: InferInput<Jobs[Name]['input']>,
    options?: JobsOptions,
  ]
}[JobName<Jobs>]

type Handlers<Jobs extends JobSchemas> = {
  [Name in JobName<Jobs>]: (
    job: Omit<
      Job<InferOutput<Jobs[Name]['input']>, InferOutput<Jobs[Name]['output']>, Name>,
      'updateData'
    >,
    token?: string,
    signal?: AbortSignal,
  ) => InferOutput<Jobs[Name]['output']> | Promise<InferOutput<Jobs[Name]['output']>>
}

export class JobValidationError extends Error {
  constructor(
    readonly queueName: string,
    readonly jobName: string,
    readonly side: 'producer' | 'worker',
    readonly issues: readonly StandardSchemaV1.Issue[],
  ) {
    const details = issues.map(({ message, path }) => {
      const location = path
        ?.map((segment) => String(typeof segment === 'object' ? segment.key : segment))
        .join('.')
      return location ? `${location}: ${message}` : message
    })
    super(
      `Invalid input for job "${jobName}" in queue "${queueName}" (${side}): ${details.join('; ')}`,
    )
    this.name = 'JobValidationError'
  }
}

export function defineQueue<const Name extends string, const Jobs extends JobSchemas>({
  name,
  jobs,
}: {
  name: Name
  jobs: Jobs
}) {
  async function validateInput(jobName: string, input: unknown, side: 'producer' | 'worker') {
    const job = Object.hasOwn(jobs, jobName) ? jobs[jobName] : undefined
    if (!job) {
      throw new JobValidationError(name, jobName, side, [{ message: 'Unknown job name' }])
    }

    const schema = job.input['~standard']
    const result = await schema.validate(input)
    if (result.issues) {
      throw new JobValidationError(name, jobName, side, result.issues)
    }
    return result.value
  }

  return {
    name,
    createQueue(options: QueueOptions) {
      const queue = new Queue<unknown, unknown>(name, options)

      return {
        queue,
        add: async <Args extends AddArgs<Jobs>>(...[jobName, input, jobOptions]: Args) => {
          await validateInput(jobName, input, 'producer')
          return (await queue.add(jobName, input, jobOptions)) as Job<
            InferInput<Jobs[Args[0]]['input']>,
            InferOutput<Jobs[Args[0]]['output']>,
            Args[0]
          >
        },
      }
    },
    createWorker(handlers: Handlers<Jobs>, options: WorkerOptions) {
      return new Worker<unknown, unknown>(
        name,
        async (job, token, signal) => {
          try {
            job.data = await validateInput(job.name, job.data, 'worker')
          } catch (error) {
            if (error instanceof JobValidationError) {
              throw Object.assign(new UnrecoverableError(error.message), { cause: error })
            }
            throw error
          }
          const handler = handlers[job.name as JobName<Jobs>]
          return handler(job as unknown as Parameters<typeof handler>[0], token, signal)
        },
        options,
      )
    },
  }
}
