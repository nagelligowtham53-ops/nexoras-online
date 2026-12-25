# Architecture rules

- Grade bank answers through the authenticated caller client, not a service-role RPC without user identity; grade_answers enforces auth.uid().
- Paper assembly must satisfy each subject and supported question-type quota without cross-subject backfill; incomplete or unsupported section blueprints cannot launch scored papers. Readiness and assembly share one per-subject, per-type eligibility pool (typeBlueprint + fetchPool in test-generation.ts), so a "ready" report always assembles and no question fills another type's slot.
- Extend the existing canonical scorer with explicit opt-in partial-credit and numeric policies; shared policies remain testable and never infer JEE Advanced partial marks from generic multiple-choice questions.

- Link founder Person and Organization structured data through stable canonical `@id` values, and keep those relationships consistent with visible About content so search engines receive one unambiguous identity.
- Keep Google Gen AI access in the shared server-only Gemini module, with endpoint authentication and database-backed per-user limits; this prevents secret exposure and divergent error handling.
- Default existing AI entry points to the explicitly configured Gemini model after verified failure of legacy integrations, while retaining explicit Groq and BYO provider branches; never silently fail over between providers.
- Gemini presentation settings never persist or transmit a browser-supplied key; the shared server credential is the only supported Gemini credential.- Retry Gemini only for transient 5xx and short per-minute 429s, with bounded exponential backoff and jitter before any output streams; daily-quota and permanent errors fail fast, so users get an honest message instead of a long wait.
- Test attempts persist only through /api/submit-attempt: the client sends question IDs, selected answers, and a per-start submission_token; the server re-grades via the caller-scoped grade_answers RPC, scores from exam_configs, and writes with supabaseAdmin (test_attempts blocks client inserts). The unique (user_id, submission_token) index makes retries idempotent — never trust client-computed counts.
- The mock-test catalog renders only from active exam_configs rows; exams without a linked db_exam show "Not available yet" and must never launch from a hardcoded fallback spec.
- Shared student preferences and tasks use authenticated caller-scoped server functions and identity-keyed query caches; this prevents cross-account workspace leaks without duplicating exam data.
- Self-tracked learning task completion never awards XP or certifies mastery; assessment analytics must continue to use trusted graded records.
- Keep legacy /api/record-attempt as an authenticated non-writing retirement response; counts alone cannot prove a scored result or authorize rewards.
- Use the managed SQL migration tool for additive schema updates; preserve both existing migration histories and the generated blank Drizzle schema rather than reconstructing the live database from either directory alone.
- Mentor conversations/messages are account-owned with a compound ownership foreign key; personalized context is loaded server-side through the caller client, and self-reported preferences never establish assessment mastery.
- Namespace browser drafts/caches by the current account and keep optional BYO presentation credentials only in memory, clearing them on identity changes; browser storage is never a permissions boundary.
- Keep competition pages isolated from student tools; sibling event pages use non-nested route IDs unless the parent renders Outlet, so event additions cannot replace interview or study flows.

- Competition registration is account-owned and server-written after email verification, with database-enforced closure and unique-account retries; guardian acceptance requires an authenticated organizer and auditable confirmation, never participant-controlled status.
- Competition projects use service-only atomic save/review functions with version checks and immutable entry IDs; screenshots remain private and uploads pass authenticated eligibility, size and file-signature validation, so browser writes cannot bypass the deadline or review state.
