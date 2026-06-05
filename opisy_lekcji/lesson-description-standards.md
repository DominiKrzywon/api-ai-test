# Lesson Description Standards

This document defines the editorial standard for `opis_lekcji.md` files in the
AI Testers API course.

The lesson description is not a transcript summary and not a checklist. It is a
student-facing companion essay. Its job is to help the learner understand what
the lesson teaches, name the transferable patterns, connect the video to
broader AI-assisted development and API testing practice, and leave with sources
that are worth reading after the video.

## Core Principle

Write the description as something a student would choose to read after the
video because it clarifies the lesson and extends it. If the page only proves
that the lesson had steps, it is not good enough.

Good descriptions should:

- explain the deeper idea behind the lesson,
- separate AI workflow lessons from API/Playwright lessons,
- reduce bullet lists in favor of clear prose,
- add theory, tradeoffs, and transfer rules,
- keep only useful implementation detail,
- include curated sources.

## Default Structure

Use this structure for implementation and concept lessons. The exact heading
names may be adjusted, but the two learning tracks should remain visible.

```markdown
# Lekcja N: <temat>

![Lekcja N - tytuł](images/<intro-image>)

## O co naprawdę chodzi w tej lekcji?

## Ścieżka AI: <nazwa wzorca>

## Ścieżka API i Playwright: <nazwa wzorca>

## Jak przenieść ten wzorzec do własnego projektu?

## Materiały z lekcji

## Źródła i materiały dodatkowe
```

For assignment lessons:

```markdown
# Lekcja N: <temat zadania>

![Lekcja N - tytuł](images/<intro-image>)

## Dlaczego to zadanie jest ważne?

## Jak myśleć przed implementacją?

## Jak prowadzić agenta?

## Na co uważać w testach API?

## Materiały z lekcji

## Źródła i materiały dodatkowe
```

## Prose First

The main educational content should be written as paragraphs. Bullet lists are
allowed, but only when they genuinely improve scanability.

Use bullets for:

- lesson materials,
- source links,
- endpoint lists,
- short acceptance criteria,
- short command snippets.

Avoid bullets for the core explanation. If a section contains mostly bullets,
rewrite it into prose. A student should be able to read the description as an
essay, not as a meeting note.

## Two Learning Tracks

Most lessons teach two things at once. Make both visible.

### AI Track

Explain the AI-assisted development pattern:

- what context the agent needed,
- why exploration or planning happened before coding,
- what the human reviewed,
- what mistakes the agent could make,
- how the same pattern transfers to another project.

The AI track should not say only "we asked the agent". It should explain why
that interaction matters.

### API / Playwright Track

Explain the testing and engineering pattern:

- what API concept is involved,
- what Playwright mechanism is used,
- what makes the test stable or brittle,
- what the test should assert,
- what should remain outside the test,
- how the same approach applies beyond the course project.

The API track should not only repeat endpoints from the video. It should teach
how to reason about them.

## Visual Standard

Each description should start with the lesson title image immediately after the
H1.

Current title image status:

| Lesson | Intro image |
|---|---|
| `ait2api1s01l00-context-engineering` | `images/l0-title.webp` |
| `ait2api1s01l01-signin` | `images/l1-title.webp` |
| `ait2api1s01l02-dotenv` | `images/l2-title.webp` |
| `ait2api1s01l03-signup` | `images/l3-title.webp` |
| `ait2api1s01l04-zadanie-agents-openapi` | `images/l4-title.webp` |
| `ait2api1s01l05-openapi-automation` | `images/l5-title.webp` |
| `ait2api1s01l06-authenticated-user-fixture` | `images/l6-title.webp` |
| `ait2api1s01l07-test-data-cleanup` | `images/l7-title.webp` |
| `ait2api1s01l08-testplan` | `images/l8-title.webp` |
| `ait2api1s01l09-zadanie2` | `images/l9-title.webp` |

Additional images should support the essay. Do not add an image only to break
up text. Use images to introduce a concept, show a workflow, or summarize a
transferable model.

Published lesson images should be web assets, not raw production stills. Use
WebP files capped at 1600px width for the platform package. This gives course
slides enough sharpness for small code and endpoint text while keeping transfer
small. The default command is:

```bash
node scripts/optimize-lesson-images.mjs
```

The command converts PNG/JPG files under `opisy_lekcji` to `.webp`, updates
Markdown image references, and removes the larger source files. Keep full
1920x1080 PNG/JPG exports only as temporary generation inputs; they should not
be the assets referenced by published lesson HTML.

## Source Standard

Sources should extend the lesson, not decorate it.

Prefer:

- official Playwright docs,
- OpenAPI/Swagger specifications and documentation,
- RFCs for authentication/token standards,
- OWASP guides for secrets, API security, session management, and test data,
- credible engineering writing about AI-assisted development,
- learning-design sources only when improving course format.

Use three to seven strong sources per lesson. Avoid random blog posts when
official docs exist.

## Review Standard

After rewriting, review every lesson from the perspective of a course
participant. The review should answer:

1. Would I understand why this lesson matters?
2. Did I learn something beyond what the video showed?
3. Is the AI workflow pattern reusable?
4. Is the API/Playwright concept explained clearly?
5. Are sources useful and worth opening?
6. Are bullets limited to places where they help?
7. Does the description read like a companion essay?

Track the review in a separate plan/review file so future edits can continue
from the same standard.
