# Lesson Description Rewrite Plan

This file tracks the rewrite of AI Testers API lesson descriptions from
checklist-style recaps into prose-first companion essays.

## Rewrite Contract

Each rewritten `opis_lekcji.md` should:

- start with the lesson title image,
- read primarily as prose,
- explain what the student can learn beyond the video,
- include an AI-assisted-development learning track,
- include an API/Playwright/testing learning track where applicable,
- keep bullets mostly for materials, endpoints, source links, and short
  acceptance criteria,
- include curated sources,
- avoid production-log details and raw transcript paraphrase.

## Target Structure

Normal lessons:

```markdown
# Lekcja N: <temat>

![Lekcja N - tytuł](images/<title-image>)

## O co naprawdę chodzi w tej lekcji?

## Ścieżka AI: <wzorzec>

## Ścieżka API i Playwright: <wzorzec>

## Jak przenieść ten wzorzec do własnego projektu?

## Materiały z lekcji

## Źródła i materiały dodatkowe
```

Assignment lessons:

```markdown
# Lekcja N: <temat zadania>

![Lekcja N - tytuł](images/<title-image>)

## Dlaczego to zadanie jest ważne?

## Jak myśleć przed implementacją?

## Jak prowadzić agenta?

## Na co uważać w testach API?

## Materiały z lekcji

## Źródła i materiały dodatkowe
```

## Lesson Rewrite Status

| Lesson | Rewrite | Learner review | Notes |
|---|---:|---:|---|
| `ait2api1s01l00-context-engineering` | done | done | Added concrete README transfer example after review |
| `ait2api1s01l01-signin` | done | done | Added stable-vs-brittle signin assertion guidance |
| `ait2api1s01l02-dotenv` | done | done | Added `.env` / `.env.example` / CI secrets distinction |
| `ait2api1s01l03-signup` | done | done | Added data lifecycle and idempotency note |
| `ait2api1s01l04-zadanie-agents-openapi` | done | done | Added definition-of-done paragraph for assignment solution |
| `ait2api1s01l05-openapi-automation` | done | done | Added concrete implementation-shape paragraph and source adjustment |
| `ait2api1s01l06-authenticated-user-fixture` | done | done | Added concrete fixture exposure/boundary paragraph |
| `ait2api1s01l07-test-data-cleanup` | done | done | Added cleanup failure and non-test-data safety guidance |
| `ait2api1s01l08-testplan` | done | done | Added plan status semantics and ambiguous-token guidance |
| `ait2api1s01l09-zadanie2` | done | done | Added final self-review guidance |

## Learner Review Rubric

For each lesson, review from a participant perspective:

1. Does the description explain why the lesson matters?
2. Does it teach something beyond the video?
3. Is the AI workflow pattern reusable?
4. Is the API/Playwright concept clear?
5. Are there too many bullets?
6. Are the sources useful?
7. Would this help me complete the next lesson or apply the idea in my own
   project?

## Review Log

2026-06-04: Three learner-perspective subagent reviews were run on lesson
groups L0-L3, L4-L6, and L7-L9. The reviews found that the new prose-first
shape reads like an educational companion essay and that bullets are no longer
overused. Follow-up fixes were applied:

- L0: add a concrete README context example before asking an agent for tests.
- L1: clarify stable assertions for `signin` and negative-login value.
- L2: distinguish local `.env`, `.env.example`, and CI secrets.
- L3: explain generated data vs cleanup/idempotency lifecycle.
- L4: add a "good enough" definition for the OpenAPI/Swagger assignment.
- L5: connect the essay to final implementation shape and remove the premature
  fixtures source.
- L6: clarify what a good fixture exposes and what it should not hide.
- L7: add cleanup failure and safe deletion guidance.
- L8: add practical status semantics for `api-test-plan.md` and ambiguous token
  behavior.
- L9: add final self-review guidance for the assignment.
