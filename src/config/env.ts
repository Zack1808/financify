import { z } from 'zod'

const envSchema = z.object({
  VITE_SUPABASE_URL: z.url({
    protocol: /^https?$/,
    error: 'must be the http(s) URL of your Supabase project',
  }),
  VITE_SUPABASE_PUBLISHABLE_KEY: z
    .string({ error: 'is missing' })
    .trim()
    .min(1, { error: 'must not be empty' }),
})

export type Env = z.infer<typeof envSchema>

export const parseEnv = (raw: Record<string, unknown>): Env => {
  const result = envSchema.safeParse(raw)

  if (!result.success) {
    const problems = result.error.issues
      .map((issue) => `- ${issue.path.join('.')}: ${issue.message}`)
      .join('\n')

    throw new Error(
      `Invalid environment variables:\n${problems}\nCopy .env.example to .env and fill in the values.`,
    )
  }

  return result.data
}

export const env = parseEnv(import.meta.env)
