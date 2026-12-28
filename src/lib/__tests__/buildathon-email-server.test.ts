import { beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({
  messageId: null as string | null,
  status: 'Sent — delivery not confirmed',
  logs: [] as { timestamp: string; recipient: string; event_type: string; message_id: string; tags: string[] }[],
  failLogs: false,
}))

vi.mock('@lovable.dev/email-js', () => ({
  listEmailLogs: vi.fn(async () => {
    if (state.failLogs) throw new Error('Temporary log failure')
    return { data: state.logs }
  }),
}))
vi.mock('../email-templates/send-email', () => ({ sendTemplateEmail: vi.fn() }))
vi.mock('@/integrations/supabase/client.server', () => ({
  supabaseAdmin: {
    from: (table: string) => {
      const filters: Record<string, unknown> = {}
      let update: Record<string, unknown> | null = null
      const result = () => {
        const matched = filters['email_message_id'] === undefined || filters['email_message_id'] === state.messageId
        if (update && matched) {
          if (typeof update['email_message_id'] === 'string') state.messageId = update['email_message_id']
          if (typeof update['email_status'] === 'string') state.status = update['email_status']
        }
        return { data: table === 'buildathon_registrations' ? [{ id: 'registration-1' }] : matched ? [{ id: 'submission-1' }] : [], error: null }
      }
      const query = {
        select: () => query,
        update: (value: Record<string, unknown>) => { update = value; return query },
        eq: (key: string, value: unknown) => { filters[key] = value; return query },
        is: () => query,
        limit: () => query,
        single: async () => ({ data: table === 'buildathon_registrations' ? { email: 'participant@example.com' } : { registration_id: 'registration-1', email_attempted_at: '2026-12-26T04:00:05Z', email_sent_at: '2026-12-26T04:00:06Z', email_message_id: state.messageId }, error: null }),
        maybeSingle: async () => ({ data: { id: 'submission-1' }, error: null }),
        then: (resolve: (value: ReturnType<typeof result>) => unknown) => Promise.resolve(result()).then(resolve),
      }
      return query
    },
  },
}))

import { listEmailLogs } from '@lovable.dev/email-js'
import { recordBuildathonEmailFailure, refreshBuildathonEmailStatus } from '../buildathon-email.server'

beforeEach(() => {
  state.messageId = null
  state.status = 'Sent — delivery not confirmed'
  state.logs = [{ timestamp: '2026-12-26T04:00:06.849Z', recipient: 'participant@example.com', event_type: 'sent', tags: ['buildathon-confirmation'], message_id: 'actual-provider-message' }]
  state.failLogs = false
  vi.clearAllMocks()
})

describe('Buildathon email reconciliation and failures', () => {
  it('looks up the actual template tag, verified recipient and send-attempt time', async () => {
    await refreshBuildathonEmailStatus('submission-1')
    expect(listEmailLogs).toHaveBeenCalledWith(expect.objectContaining({ tag: 'buildathon-confirmation', recipient: 'participant@example.com', event_type: 'sent', since: '2026-12-26T04:00:05.000Z' }), expect.any(Object))
    expect(state.messageId).toBe('actual-provider-message')
    expect(state.status).toBe('Sent — delivery not confirmed')
  })

  it('records a bounce after reconciling a delayed message ID', async () => {
    await recordBuildathonEmailFailure('actual-provider-message', 'participant@example.com', 'Email delivery failed (bounced)')
    expect(state.messageId).toBe('actual-provider-message')
    expect(state.status).toBe('Email delivery failed (bounced)')
  })

  it('does not apply an unrelated email outcome to the same recipient', async () => {
    await recordBuildathonEmailFailure('unrelated-message', 'participant@example.com', 'Email delivery failed (bounced)')
    expect(state.status).toBe('Sent — delivery not confirmed')
  })

  it('leaves the successful submission intact when delivery logs are temporarily unavailable', async () => {
    state.failLogs = true
    await expect(refreshBuildathonEmailStatus('submission-1')).resolves.toBeUndefined()
    expect(state.messageId).toBeNull()
    expect(state.status).toBe('Sent — delivery not confirmed')
  })
})
