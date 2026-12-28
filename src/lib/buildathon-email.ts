import type { EmailEvent } from '@lovable.dev/email-js'

export const BUILDATHON_EMAIL_TAG = 'buildathon-confirmation'

/** Choose the first sent event for this submission's attempt, never an earlier email. */
export function findBuildathonConfirmationMessage(events: EmailEvent[], attemptedAt: string, recipient: string): string | null {
  const attempted = Date.parse(attemptedAt)
  if (!Number.isFinite(attempted)) return null
  const match = events
    .filter((event) => {
      const timestamp = Date.parse(event.timestamp)
      return event.tags?.includes(BUILDATHON_EMAIL_TAG) === true && event.recipient.toLowerCase() === recipient.toLowerCase() && event.event_type === 'sent' && typeof event.message_id === 'string' && event.message_id.length > 0 && Number.isFinite(timestamp) && timestamp >= attempted
    })
    .sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp))[0]
  return match?.message_id ?? null
}
