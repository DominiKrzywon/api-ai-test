# Lesson descriptions

This directory is the authoring source for AI Testers lesson descriptions.

For each lesson keep:

- `opis_lekcji.md` - readable authoring version.
- `opis_lekcji.html` - platform-ready lesson body generated from the Markdown source.
- `transkrypcja-video.srt` - authoring transcript only; excluded from the student-facing repo.
- prompt/session/task files such as `chatgpt-prompt.txt`, `codex-podsumowanie-sesji.md`, `implementation-plan.md`, or `ZADANIE.md`.

The platform HTML format comes from `AIT2_TEAM Main`, tabs `Lekcje HTML Template` and `Lekcje HTML Przyklad`. The local copy is `platform-html-template.html`.

Generate and validate platform HTML from the workspace root:

```bash
node scripts/lesson-html.mjs generate
node scripts/lesson-html.mjs validate
```

Validate one lesson:

```bash
node scripts/lesson-html.mjs validate l1-signin
```

After generation, sync student-facing lesson materials:

```bash
cd /Users/slawek/videos/visuals-ai-testers
./sync-opisy-do-ai-testers-api.sh --dry-run
./sync-opisy-do-ai-testers-api.sh
```
