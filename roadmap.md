# Roadmap

## Selected question-bank security fix
- [x] Restrict only the flagged public question read rule to verified, active rows; live API tests reject inactive/unverified rows and answer-key reads, safe-view counts match, existing administrator read policy preserved; 346 automated tests and preview build pass; selected scan finding marked fixed

## AI Buildathon 2027 — preserve the existing Nexoras platform
- [x] Inspect the uploaded event brief, existing routes and homepage; no existing Buildathon implementation found
- [x] Public-event milestone: overview and standalone expandable rules preview, tracks, benefits, confirmed event dates, placeholder-labelled gift cards and official contact; homepage and signed-in student dashboard announcements, mobile/reduced-motion checks passed
- [x] Public milestone checks: 336 automated tests passed; browser verified page navigation, registration expiry without fabricated results, reduced motion, mobile overflow and navigation into the unchanged interview portal; signed-in dashboard retained learning tasks; preview build OK
- [x] Open registration milestone: authenticated private entries, unique IDs, rules acceptance, individual/teams up to three, server/database deadline enforcement and organizer review; preview build OK, 346 tests pass, signed-in team registration/reload/mobile and signed-out gate verified; replay returns same entry and database confirms exactly one; unauthenticated write returns 401; security review clean; test entries removed
- [x] Approved guardian-email verification: minors remain pending until every guardian emails the official organizer and an authorized organizer records verification; browser verified pending → organizer confirmation → registered with saved verifier/time/note (simulated test consent only, removed afterward)
- [x] Project submission verification: private screenshot upload and draft save/reload, permanent ID, unregistered and guardian-pending gates, cross-account project/screenshot denial, non-organizer review denial, and automatic closed-deadline UI passed live checks; database deadline guards and service-only save/review privileges confirmed; prior finalization/corrections/approval checks preserved
- [x] Confirmation email completion: active sender domain confirmed, actual prior send event reconciled without another email, matching requires template tag plus recipient and attempt time; delayed IDs, bounce tracking, unrelated events and log failures covered by tests; unsigned email events rejected live; 369 automated tests and preview build passed, temporary test records/screenshots removed; inbox delivery and real terminal delivery events are not claimed
- [ ] Authorized judging, final rank confirmation and publication; organizer approved originality → usefulness → execution → design → presentation tie-break, with judge review for remaining ties
- [ ] Verified leaderboard, private result lookup and signed PDF certificates with QR verification
- [x] Receive and store the authorized organizer signature photo as an app asset; original handwriting preserved, not yet placed on certificates
- [ ] Gift-card verification/delivery administration and confirmed winner notifications; organizer retained ₹xxx placeholders, real amounts remain unconfirmed; contact confirmed as nagelligowtham53@gmail.com; outgoing email verification remains required
- [x] Submission release checks: approved confirmation and editing lock, organizer review access, mobile overflow, and existing AI Mock Interview navigation passed live; updated public site still requires publishing
- [ ] Later event release gates: reciprocal two-non-admin-account isolation checks for future result/certificate features, real guardian confirmations by the organizer, certificate issuance and full AI interview-session regression; do not treat these later stages as completed

## Nexoras 2.0 — all twelve modules in tested stages
- [x] Read the complete upgrade brief and confirm staged delivery of all modules
- [x] Audit routes, existing tools, navigation, profile and dashboard
- [x] Inspect live database schema, ownership policies and storage availability
- [x] Complete AI/backend/security source audit
- [x] Approve consolidated architecture audit and implementation plan
- [ ] Phase 2: unified editable student profile/onboarding, navigation, truthful dashboard, shared activity foundation and free-access consistency
- [x] Foundation milestone: editable private preferences, skippable onboarding, saved tasks, truthful dashboard, settings/navigation and free homepage wording (signed-in save/reload and mobile checks passed)
- [x] Retire client-count-only attempt endpoint; forged-count POST returns 410 and saves no attempt/XP; active UI has no remaining caller
- [x] Private-data checks: two accounts cannot cross-read profiles/preferences/tasks/conversations/messages, update another account's task or attach messages to another account's conversation; sign-out clears cached private workspace
- [x] Isolate browser resume/interview drafts and presentation cache by account; optional BYO keys stay in memory and clear on identity changes
- [ ] Complete foundation integrity gate: atomic exam rewards and server-issued paper manifests, plus common activity model for upcoming modules
- [ ] Phase 3: persistent personalized AI Mentor, advanced Mock Interview and evidence-based Learning Intelligence
- [x] Mentor milestone: secure server-loaded profile context, private conversations/messages, new/delete history, copy/retry and error handling; real Gemini reply HTTP 200 persisted and displayed after reload, mobile checked
- [x] Milestone verification: 330 automated tests passed; friendly simulated provider failure, duplicate Enter prevention, durable conversation deletion, public free-access wording and zero wallet debits verified; preview build OK
- [ ] Remaining Mentor polish: conversation renaming, full-history pagination and progress-aware recommendations as new assessment/activity modules become available
- [ ] Phase 4: saved Career Roadmaps, privacy-controlled Portfolio publishing and Coding Lab with isolated execution only
- [ ] Phase 5: private Study Materials, source-verified College Intelligence and authentic Opportunities with application tracking
- [ ] Phase 6: cross-module Achievements, tested Voice Assistant and real-record Performance Analytics
- [ ] Phase 7: integrated acceptance flows, two-account privacy tests, existing-feature regressions, mobile/accessibility/performance checks and release report
- [ ] Resolve external dependencies before enabling affected flows: isolated code execution provider, verified college/opportunity datasets, and any unavailable voice service

## Complete all-exam engine repair (uploaded spec, Oct 17 2026)
- [x] Audit all 14 exam configs, readiness validation, bank queries, generation, sessions, scoring, explanations, tests
- [x] Mock-test catalog now renders only from database configs; exams without a linked bank show "Not available yet" and can never launch
- [x] Repair question-bank retrieval/validation: no cross-subject/exam substitution, no fake counts, dedupe
- [x] Full-length readiness gate: exact paper or disabled with specific shortage report; shorter tests only explicit+labelled
- [x] Fix JEE Main "75 available" vs MCQ/numerical split mismatch (shared per-type pools, 39 numerical questions added, negative scores now save)
- [ ] Fill remaining banks: NEET Botany/Zoology, BITSAT English & LR, COMEDK/EAMCET/MHT CET full-length depth
- [x] Server-authoritative grading per exam config; idempotent submissions via /api/submit-attempt + submission_token (verified: retry returns duplicate, no double XP); score ≤ max
- [x] AI explanation endpoint audited: Gemini default with sanitized errors; no runtime 404 evidence; score unaffected
- [ ] Exam-by-exam verification suite for all 14 exams (automated + representative E2E)
- [ ] Per-exam release gate status report; report gaps, never fabricate
- [ ] Verify/correct the 8 newly inserted exam configs (CUET, GATE, CAT, UPSC, CLAT, NDA, SSC CGL, TG EAPCET) against official sources — currently marked REFERENCE/PENDING, not launchable

## Examination engine restoration (uploaded master requirements)
- [x] Audit configuration, retrieval, bank readiness, grading and persistence; identify hardcoded/config drift, cross-subject backfill, unsupported formats and client-count persistence
- [x] Repair authenticated grade_answers caller mismatch, strict numeric parsing and explicit partial-credit scoring; 301 automated regressions passed
- [ ] Add immutable configuration versions, exam-specific sections and server-owned atomic submissions
- [ ] Verify supplied patterns against official bulletins for all 14 requested exams
- [x] Block incomplete subject quotas, fake JEE Main MCQ-only full papers, generic JEE Advanced scoring, unmapped Botany/Zoology and unconfigured exam starts; remove invented rank predictions
- [ ] Complete answer-key/explanation and syllabus validation: bank currently has only single-correct records (Physics 355, Chemistry 119, Mathematics 117, Biology 35), not readiness certification
- [ ] Connect section timers, grouped questions, autosave, answer controls and reconciled saved results
- [ ] Execute supplied acceptance tests and authenticated desktop/mobile exam flows; release validated exams only
- [x] Verify signed-in 25-question COMEDK Physics practice starts, accepts an answer, grades in the UI without ungraded errors, applies zero wrong-answer penalty and saves 0/25 through the existing path
- [ ] Replace legacy client-count attempt recording with atomic server-owned manifests and idempotent grading; existing save verification is not proof against forged counts

## Secure Gemini integration
- [x] Audit existing AI features and application credit wallet
- [x] Configure GEMINI_API_KEY securely; verify gemini-3.8-flash with a useful direct response
- [x] Add shared authenticated Gemini access to chat (including resume/interview callers), planner, explanations, recommendations, themes, presentations, and blog drafts; retain explicit provider branches
- [x] Implement durable per-user request limits; defer credit charging per owner's Keep AI free decision (zero AI debit rows verified)
- [x] Validate bounded inputs, structured-output checks, safe errors, 28 automated tests, signed-in failure flows, and desktop/mobile rendering
- [ ] Verify successful app-level AI flows: blocked by repeated Google 503 high-demand responses, despite one successful direct streaming request; no automatic model/provider fallback
- [ ] Verify published Gemini behavior: requires owner publishing updated app and secrets
- [x] Identify unsupported runtime AI exam generation and static career roadmaps; leave verified question bank and deterministic grading unchanged

## Founder identity correction
- [x] Correct About page copy, search metadata and founder structured data
- [x] Audit website and published blog content for conflicting founder claims (none found)
- [x] Verify About indexing signals, sitemap, and desktop/mobile presentation (published page returns 200; corrected metadata verified in preview; publishing and Google recrawl still required)

## Earlier campaign work (outside this correction)

- [ ] Audit existing credits, auth, admin, routing, and theme architecture
- [ ] Design secure reusable campaign and referral data model
- [ ] Implement and apply database migration with atomic rewards and analytics
- [ ] Implement signup attribution, verification processing, and server functions
- [ ] Add temporary festive shell, homepage banner, and distraction-free indicators
- [ ] Build Refer & Earn dashboard and protected admin campaign controls
- [ ] Add automated tests for referral security, expiry, credits, and UI behavior
- [ ] Verify routes, metadata, mobile behavior, and regression safety
