import { PGlite } from '@electric-sql/pglite'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

export const MODERATOR_ID = '00000000-0000-4000-8000-000000000001'
export const OTHER_USER_ID = '00000000-0000-4000-8000-000000000002'

type Role = 'anon' | 'authenticated' | 'service_role'
type Claims = { aal: 'aal1' | 'aal2'; sub: string }

const migrationsFolder = fileURLToPath(new URL('../../supabase/migrations/', import.meta.url))

/**
 * An empty Postgres, inside this process, with the real migrations applied. It stands in for the
 * parts of Supabase they rely on: its roles, login functions and broad default permissions.
 */
export async function createTestDatabase() {
  const db = new PGlite()

  await db.exec(`
    create role anon;
    create role authenticated;
    create role service_role bypassrls;
    create schema auth;
    grant usage on schema auth, public to anon, authenticated, service_role;
    create table auth.users (id uuid primary key, raw_app_meta_data jsonb);
    create function auth.jwt() returns jsonb language sql stable as
      $$ select nullif(current_setting('request.jwt.claims', true), '')::jsonb $$;
    create function auth.uid() returns uuid language sql stable as
      $$ select (auth.jwt() ->> 'sub')::uuid $$;
    alter default privileges in schema public
      grant all on tables to anon, authenticated, service_role;
    alter default privileges in schema public
      grant execute on functions to anon, authenticated, service_role;
    insert into auth.users values
      ('${MODERATOR_ID}', '{"role": "moderator"}'), ('${OTHER_USER_ID}', '{}');
  `)

  for (const file of readdirSync(migrationsFolder).sort()) {
    await db.exec(readFileSync(`${migrationsFolder}${file}`, 'utf8'))
  }

  /** Runs one query with the permissions Supabase would give that caller. */
  const queryAs = async <Row = Record<string, unknown>>(
    role: Role,
    sql: string,
    params: unknown[] = [],
    claims?: Claims,
  ): Promise<Row[]> => {
    await db.query(`select set_config('request.jwt.claims', $1, false)`, [
      claims ? JSON.stringify(claims) : '',
    ])
    await db.exec(`set role ${role}`)

    try {
      return (await db.query<Row>(sql, params)).rows
    } finally {
      await db.exec('reset role')
    }
  }

  return { db, queryAs }
}
