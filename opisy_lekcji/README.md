# Lesson descriptions

This directory is the authoring source for AI Testers lesson descriptions.

Before rewriting lesson descriptions, use:

```text
lesson-description-standards.md
```

For the full publishing handoff, Vimeo links, and GitHub review links, see:

```text
/Users/slawek/videos/docs/course-publishing-handoff.md
```

For each lesson keep:

- `opis_lekcji.md` - readable authoring version.
- `opis_lekcji.html` - platform-ready lesson body generated from the Markdown source.
- `transkrypcja-video.srt` - authoring transcript only; excluded from the student-facing repo.
- prompt/session/task files such as `chatgpt-prompt.txt`, `codex-podsumowanie-sesji.md`, `implementation-plan.md`, or `ZADANIE.md`.

The platform HTML format comes from Team Main:

- Google Doc: <https://docs.google.com/document/d/1i273zW5b02acNvYASC929spUPd5hI2B862FgfYB6rCw/edit?usp=drivesdk>
- Template tab: `Lekcje HTML Template`
- Example tab: `Lekcje HTML Przyklad`

The local template copy is `platform-html-template.html`.

For every future lesson package, use this order from the workspace root:

```bash
node scripts/optimize-lesson-images.mjs
node scripts/lesson-html.mjs generate
node scripts/lesson-html.mjs validate
```

The optimizer converts PNG/JPG lesson screenshots to WebP, caps them at 1600px
wide, updates Markdown references to `.webp`, and removes the original large
source image from `opisy_lekcji`. This keeps the platform package small enough
for web delivery while preserving readable slide text. Use full-size PNG/JPG
only as temporary source material, not as the published lesson asset. If the
WebP encoder is missing locally, install it with `brew install webp`.

Validate one lesson:

```bash
node scripts/lesson-html.mjs validate ait2api1s01l01-signin
```

Generate one lesson:

```bash
node scripts/lesson-html.mjs generate ait2api1s01l01-signin
```

Validate a direct HTML file:

```bash
node scripts/lesson-html.mjs validate visuals-ai-testers/opisy_lekcji/ait2api1s01l01-signin/opis_lekcji.html
```

The validator enforces the platform fragment shape:

- centered first `<h2>` with `lid`, `url`, and exact style
- shortcode `[sc name="ait2api1-link-knowledge-and-code-base"]` immediately
  after the `<h2>`
- Vimeo `<iframe>` immediately after the shortcode, using the video ID from
  `production-manifest.json`
- centered `<h3>` for `Materiały dodatkowe`, preserving the page heading flow
  before lesson-level `<h4>` sections
- lesson ID convention such as `ait2api1s01l00`
- centered prompt `<h4>` with the platform spacing style
- prompt code blocks as `<pre class="EnlighterJSRAW" data-enlighter-language="generic">`
- Markdown images converted to the platform image placeholder:
  `<div align="center"><img class="aligncenter" src="imgpath/NAZWA_PLIKU" alt=""  /></div>`
- platform image placeholders reference `.webp` files, not raw PNG/JPG exports
- external links with `target="_blank"` and `rel="noopener"`
- supported tags only
- balanced and correctly nested tags
- no leftover Markdown image syntax or fenced-code markers
- no duplicate `Wideo na Vimeo` link inside `Materiały z lekcji`; the iframe is
  the lesson video embed
- callout classes limited to `update_lesson` and `tip_lesson`

Do not hand-edit generated HTML as the default workflow. Update
`scripts/lesson-html.mjs` when the platform shape changes, regenerate HTML, and
validate again.

The generated HTML is a platform body fragment. It is valid for upload/review as
source, but the final visual rendering should be checked inside the course
platform after pasting or importing it there.

After generation, sync student-facing lesson materials:

```bash
cd /Users/slawek/videos/visuals-ai-testers
./sync-opisy-do-ai-testers-api.sh --dry-run
./sync-opisy-do-ai-testers-api.sh
```

The sync destination is:

```text
/Users/slawek/IdeaProjects/ai-testers-api/opisy_lekcji/
```

Raw transcripts are excluded from the student-facing sync by default.

When sharing Google Docs that link to Markdown/HTML in GitHub, commit and push
the student-facing repository first. Otherwise the document may look correct but
open stale GitHub content.
