import { createEmailWebhookHandler } from '@lovable.dev/email-js'
import { createFileRoute } from '@tanstack/react-router'
import { recordBuildathonEmailFailure } from '@/lib/buildathon-email.server'

export const Route = createFileRoute("/lovable/email/events")({
  server: {
    handlers: {
      POST: ({ request }) => {
        const apiKey = process.env['LOVABLE_API_KEY']
        if (!apiKey) {
          console.error('Missing required environment variables')
          return Response.json({ error: 'Server configuration error' }, { status: 500 })
        }
        const handler = createEmailWebhookHandler({
          apiKey,
          on: {
            // Placeholder handlers — replace each log with the feature's reaction.
            // Throw on failure so the delivery is retried.
            'email.bounced': async (event) => {
              await recordBuildathonEmailFailure(event.data.message_id, event.data.recipient, 'Email delivery failed (bounced)')
            },
            'email.complaint': async (event) => {
              await recordBuildathonEmailFailure(event.data.message_id, event.data.recipient, 'Email delivery failed (complaint)')
            },
            'email.unsubscribed': async (event) => {
              await recordBuildathonEmailFailure(event.data.message_id, event.data.recipient, 'Recipient unsubscribed')
            },
          },
        })
        return handler(request)
      },
    },
  },
})
