import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  dialect: 'postgresql',
  schema: './db/schema.ts',
  // MUST stay `netlify/database/migrations` so Netlify applies migrations on deploy.
  out: 'netlify/database/migrations',
})
