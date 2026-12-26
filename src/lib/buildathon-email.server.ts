import { projectSchema } from './buildathon-submission'
import { sendTemplateEmail } from './email-templates/send-email'
import { listEmailLogs } from '@lovable.dev/email-js'

// Per-event claim plus a permanent provider idempotency key protects concurrent retries.
export async function sendBuildathonConfirmation(id: string) {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  const claim = await supabaseAdmin.rpc('claim_buildathon_confirmation', { p_id: id })
  if (claim.error || !claim.data?.id) return
  const submission = claim.data
  const registration = await supabaseAdmin.from('buildathon_registrations').select('full_name,email,registration_code,track').eq('id', submission.registration_id).single()
  const project = projectSchema.safeParse(submission.project)
  let status = 'Email delivery failed'
  let messageId: string | null = null
  let sentAt: string | null = null
  try {
    if (registration.error || !registration.data || !project.success || !submission.submitted_at) throw new Error('Missing saved confirmation data')
    const sent = await sendTemplateEmail('buildathon-confirmation', registration.data.email, {
      idempotencyKey: `buildathon-confirmation-${submission.id}`,
      label: `buildathon-confirmation-${submission.id}`,
      replyTo: 'nagelligowtham53@gmail.com',
      templateData: { name: registration.data.full_name, registrationCode: registration.data.registration_code, submissionCode: submission.submission_code, title: project.data.title, track: registration.data.track, submittedAt: `${new Date(submission.submitted_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST` },
    })
    if (sent.sent) { status = 'Sent — delivery not confirmed'; sentAt = new Date().toISOString(); messageId = sent.messageId ?? null }
    else status = sent.reason === 'recipient_suppressed' ? 'Recipient suppressed' : 'Pending'
  } catch { /* Submission remains successful; organizer may retry the same logical email. */ }
  await supabaseAdmin.from('buildathon_submissions').update({ email_status: status, email_sent_at: sentAt, email_message_id: messageId }).eq('id', id).eq('email_status', 'Sending')
  if (sentAt && !messageId) await refreshBuildathonEmailStatus(id)
}

export async function refreshBuildathonEmailStatus(id: string) {
  try {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    const row = await supabaseAdmin.from('buildathon_submissions').select('email_attempted_at,email_sent_at,email_message_id').eq('id', id).single()
    if (!row.data?.email_sent_at || row.data.email_message_id) return
    const logs = await listEmailLogs({ tag: `buildathon-confirmation-${id}`, since: row.data.email_attempted_at ?? row.data.email_sent_at, limit: 20 }, { apiKey: process.env['LOVABLE_API_KEY']! })
    const sent = logs.data.find((event) => event.event_type === 'sent' && event.message_id)
    if (sent?.message_id) await supabaseAdmin.from('buildathon_submissions').update({ email_message_id: sent.message_id }).eq('id', id).is('email_message_id', null)
  } catch { /* Delivery correlation may lag; never turn a recorded submission into an error. */ }
}

export async function recordBuildathonEmailFailure(messageId: string, recipient: string, status: string) {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  // Match a provider message, never an unrelated email to the same recipient.
  const result = await supabaseAdmin.from('buildathon_submissions').update({ email_status: status }).eq('email_message_id', messageId).select('id')
  if (result.error) throw new Error('Email outcome could not be recorded')
  if (result.data?.length) return
  const registrations = await supabaseAdmin.from('buildathon_registrations').select('id').eq('email', recipient).limit(2)
  if (registrations.error) throw new Error('Email registration could not be checked')
  for (const registration of registrations.data ?? []) {
    const submission = await supabaseAdmin.from('buildathon_submissions').select('id').eq('registration_id', registration.id).maybeSingle()
    if (submission.error) throw new Error('Email project could not be checked')
    if (submission.data) await refreshBuildathonEmailStatus(submission.data.id)
  }
  const retry = await supabaseAdmin.from('buildathon_submissions').update({ email_status: status }).eq('email_message_id', messageId)
  if (retry.error) throw new Error('Email outcome could not be recorded')
}