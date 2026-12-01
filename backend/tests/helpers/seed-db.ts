import { env } from 'cloudflare:workers';
import seed from '../../data/seed.sql?raw';

export async function seedDb(): Promise<void> {
  const statements = seed.split(/;\r?\n/).map((part) => part.trim()).filter(Boolean);
  for (let index = 0; index < statements.length; index += 10) {
    await env.DB.batch(statements.slice(index, index + 10).map((sql) => env.DB.prepare(sql).bind()));
  }
}
