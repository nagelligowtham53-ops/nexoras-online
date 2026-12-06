# Nexoras 2.0: all twelve modules in tested stages

## Architecture audit

**Preserve, do not replace.** Nexoras already includes authenticated accounts, database-backed exam practice, deterministic grading, question-bank administration, AI chat, voice-enabled interviews, a resume editor, presentations, a planner, achievements, and a blog/CMS. The existing site and URLs remain intact.

**Extend existing tools:** chat into the Personal Mentor; interviews into Mock Interview 2.0; exam history and planner into Learning Intelligence; curated career guidance into saved Career Roadmaps; exam achievements into cross-module Growth; interview audio into a Voice Assistant.

**Build missing capabilities:** published Portfolios, an isolated Coding Lab, private Study Materials, verified College Intelligence, an authentic Opportunity Hub, and unified Performance Analytics.

**Foundation gaps:** the current profile stores little beyond a name. Dashboard schedules and some progress claims are static. Chat/interview/resume content is largely browser-local rather than account-owned. There is no shared durable activity model or established private document-storage workflow.

**Security and integrity findings requiring verification and repair:** a legacy attempt-saving endpoint accepts client-reported results; current submission rewards are not one atomic transaction; scoring formats need convergence before more exam types are supported. Explicit Groq/BYO paths lack some of Gemini's validation and limits. Some browser settings retain non-Gemini provider keys. Migration history is split across two directories. These are source-audit findings, not proof of deployed exploitation or a completed security clearance.

Live schema and ownership-policy inspection complements the source audits. Neither audit proves registration, account deletion, every AI provider, all exams, or production deployment works end-to-end; these receive explicit test gates below.

## Delivery order

### Phase 1 — audit and plan
- Complete: inspect the uploaded brief, existing modules, routes, shared styling, authentication, AI paths, schema, policies, storage availability and tests.
- Deliver this plan and maintain a phase checklist; do not mark a module complete just because its page exists.

### Phase 2 — shared student foundation
- Expand an editable central profile with education, stream/year, interests, skills, goals, learning level, language and study availability. Optional questions can be skipped.
- Add first-login onboarding, shared workspace navigation and settings while retaining access to existing tools and public pages.
- Replace decorative dashboard actions, static schedules and unsupported progress claims with working actions and real records or truthful empty states.
- Establish account-owned activities, goals and preferences; use trusted assessment records for performance, not user-entered claims.
- Correct contradictory trial/pricing copy. Nexoras stays free; no wallet deductions or payment activation.
- Verify and close the legacy scoring/reward bypass before including exam data in new achievements or analytics. Preserve existing scored practice flows while moving any remaining callers to verified submission.
- Reconcile applied migration ordering, protect private browser data during account switching, and provide secure persistence boundaries for subsequent modules.

**Gate:** profile edits survive reload, optional onboarding can be skipped, dashboard values match stored records, navigation works on mobile, and a second account cannot read or change the first account's data. Failed AI calls and successful calls both retain current zero wallet deductions.

### Phase 3 — Mentor, Mock Interview and Learning Intelligence
1. **AI Personal Mentor:** profile-aware guidance, account-owned conversations/titles/messages, new/clear conversation, copy/retry and authorized progress context. Use the existing secure Gemini integration and preserve explicit provider selection.
2. **Mock Interview 2.0:** extend existing categories, role/experience/difficulty, question count, duration and text/voice controls; one-question-at-a-time contextual follow-ups; save transcripts, reports and comparisons. Scores are practice feedback, not hiring predictions.
3. **Learning Intelligence:** editable subjects/topics/goals, recorded assessment-based weak areas, durable plans/tasks, revision scheduling, completion tracking and history. Opening a page is not mastery.

**Gate for each module:** real AI response where required, saved data reloads correctly, failures and duplicate submissions are handled, permissions pass with two accounts, and existing exam/interview/chat flows remain operational.

### Phase 4 — career, portfolio and coding
4. **Career Roadmaps:** validated AI stages, dependencies, realistic time ranges, saved milestones, edits/regeneration and recorded completion; no guaranteed salary or employment claims.
5. **Portfolio Builder:** reuse resume structures without treating sample content as real qualifications; six requested template directions, editor, preview, projects, public/private publication, unique URL and export where supported. Public output includes only fields the student chooses to publish.
6. **Coding Lab:** lessons/exercises for Python, Java, C++, JavaScript and TypeScript; editor, input/output, saved solutions/history and AI hints/reviews. Execute only through a verified isolated provider with time, memory, network and usage limits. Without that provider, code saving and review work, but execution remains clearly unavailable and this dependency stays open.

**Gate:** roadmap progress reconciles after reload; published portfolio visibility changes take effect for signed-out visitors; code results are actual provider results, never simulated passes; private solutions stay private.

### Phase 5 — materials, colleges and opportunities
7. **Study Material Generator:** private PDF/TXT and supported DOCX uploads with size/type validation, progress, secure storage and deletion; summaries, notes, flashcards, quizzes and grounded Q&A with available page/section citations. Distinguish document evidence from generated explanations.
8. **College Intelligence:** source-verified searchable institutions, required filters and comparison of up to four; official links, academic year, verification date and confidence. Missing fees/cutoffs/placements remain explicitly unknown.
9. **Opportunity Hub:** authentic sourced opportunities, location/mode/eligibility/deadline filters, saving, application stages, notes and reminders. Tracking a status never claims an external application was submitted.

**Gate:** document isolation tested across accounts, grounded answers identify absent information, citations resolve; college comparisons enforce four; opportunities link to verified sources and saved tracking survives reload. Do not populate fabricated listings to fill a screen.

### Phase 6 — growth, voice and analytics
10. **Growth/Achievements:** extend existing XP/badges with eligible learning, coding, interview, project and portfolio milestones; weekly goals/monthly challenges, privacy controls and idempotent trusted rewards. Repeated clicks do not earn progress.
11. **Voice Assistant:** reusable microphone/transcription/playback controls, waveform and stop/retry, permission handling and text fallback. Design for English/Hindi/Telugu, but advertise only languages whose text and voice flows are verified.
12. **Performance Analytics:** real activity, quiz, coding, interview, project and consistency charts; evidence-linked strengths, improvement suggestions and weekly targets. Self-reported skills remain distinguishable from assessed skills.

**Gate:** duplicate/concurrent activity handling cannot double-award XP; totals reconcile with underlying records; voice permission denial and unsupported browsers fall back safely; language and score claims match test evidence.

### Phase 7 — integration and release
- Test registration, login/logout, password recovery, sessions, account switching, data export and deletion with appropriate retention safeguards.
- Run module acceptance flows and privacy tests with at least two accounts; test public portfolio access signed out.
- Recheck existing exams, question administration, resumes, presentations, blog, referrals and legal pages for regressions.
- Test desktop/mobile, keyboard navigation, reduced motion, error/retry states and accessible contrast; measure actual performance rather than claim an unmeasured score.
- Review security scans, migration replay/recovery, upload ownership, rate limits and concurrency.
- Report completed flows, remaining dependencies and published-site checks separately. Publishing is a distinct step, not implied by saving code.

## Technical approach and affected areas
- Keep TanStack Start and existing Lovable Cloud authentication/database. App-internal authenticated operations use server functions; external hooks remain authenticated inside their server routes. No new arbitrary-code execution on the application server.
- Extend `src/routes/profile.tsx`, `dashboard.tsx`, shared navigation/layout and existing chat/interview/learning/career tools. Add distinct routes only with functional module workflows; no placeholder modules presented as complete.
- Reuse `profiles`, exam/practice tables, `user_stats`, achievements, role checks, question eligibility pools and canonical scoring. Add owned module records progressively rather than duplicate existing entities or pre-create all proposed tables.
- Record schema changes through verified migration ordering with explicit grants, RLS, constraints, ownership indexes and safe deletion behavior. Keep administrative roles separate from editable profiles.
- Consolidate provider validation, safe errors, bounded bodies, limits and output schemas around the shared server-only AI layer without silent provider/model fallback. Secrets never enter browser persistence, URLs or public logs.
- Use query-backed loading and the existing design components/tokens. Add route-specific metadata to new or changed content pages.
- Add concrete rule tests next to current tests, then authenticated UI and database read-back checks for each completed phase. Record structural decisions in `AGENTS.md` and progress in `roadmap.md`.

## Dependencies and safeguards
- **Coding execution:** a secure external execution service must be selected/configured before real code runs.
- **College/opportunity data:** verified official datasets or approved ingestion sources and refresh ownership are needed; initial verified records can be curated, not invented.
- **Voice:** browser capabilities vary; any additional service requires secure configuration and real language testing.
- **AI:** current configured Gemini remains the default with explicit alternate branches, bounded transient retries and honest quota errors. Access stays free until the owner approves otherwise.
- Ask only for owner-held credentials or policy decisions when a phase actually requires them; continue independent work while blocked dependencies remain clearly listed.