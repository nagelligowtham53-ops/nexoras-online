import { describe, expect, it } from 'vitest'
import type { EmailEvent } from '@lovable.dev/email-js'
import { findBuildathonConfirmationMessage } from '../buildathon-email'

const event = (overrides: Partial<EmailEvent>): EmailEvent => ({
  timestamp: '2026-12-26T04:00:06.849Z',
  recipient: 'participant@example.com',
  event_type: 'sent',
  tags: ['buildathon-confirmation'],
  message_id: 'message-1',
  ...overrides,
})

describe('Buildathon confirmation email correlation', () => {
  it('uses the first sent event at or after the submission attempt', () => {
    const events = [
      event({ timestamp: '2026-12-26T04:00:08Z', message_id: 'later' }),
      event({ timestamp: '2026-12-26T04:00:06Z', message_id: 'first' }),
      event({ event_type: 'bounced', message_id: 'not-a-send' }),
    ]
    expect(findBuildathonConfirmationMessage(events, '2026-12-26T04:00:05Z', 'participant@example.com')).toBe('first')
  })

  it('does not attach an earlier email to a later submission', () => {
    expect(findBuildathonConfirmationMessage([event({ timestamp: '2026-12-26T04:00:04Z' })], '2026-12-26T04:00:05Z', 'participant@example.com')).toBeNull()
  })

  it('rejects unrelated tags and recipients even when returned by the provider', () => {
    expect(findBuildathonConfirmationMessage([event({ tags: ['auth-confirmation'] }), event({ recipient: 'someone-else@example.com' })], '2026-12-26T04:00:05Z', 'participant@example.com')).toBeNull()
  })

  it('waits for a provider message ID instead of inventing one', () => {
    expect(findBuildathonConfirmationMessage([event({ message_id: undefined })], '2026-12-26T04:00:05Z', 'participant@example.com')).toBeNull()
  })
})
