import 'server-only'

import { createHmac } from 'node:crypto'
import { isIPv6 } from 'node:net'

/**
 * Identifies a network for rate limits without storing its address. The hash changes every day and
 * can't be reversed without the secret. It's stored apart from notes, so it can't be linked to one.
 *
 * Trusts `x-forwarded-for` because Vercel overwrites it. Behind another host, visitors could fake it.
 */
export function getClientHash({ headers }: { headers: Headers }): string {
  const secret = process.env.RATE_LIMIT_SECRET

  if (!secret) {
    throw new Error('RATE_LIMIT_SECRET must be set. See .env.example')
  }

  const address = headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown'
  const day = new Date().toISOString().slice(0, 10)

  return createHmac('sha256', secret).update(`${day}:${getNetwork(address)}`).digest('hex')
}

/** One IPv6 customer gets a huge range of addresses, so only the part they can't change counts. */
function getNetwork(address: string): string {
  if (!isIPv6(address) || address.includes('.')) {
    return address
  }

  const [start, end] = address.toLowerCase().split('::')
  const startGroups = start ? start.split(':') : []
  const endGroups = end ? end.split(':') : []
  const missing = end === undefined ? 0 : 8 - startGroups.length - endGroups.length
  const groups = [...startGroups, ...Array<string>(missing).fill('0'), ...endGroups]

  return groups
    .slice(0, 4)
    .map((group) => parseInt(group, 16).toString(16))
    .join(':')
}
