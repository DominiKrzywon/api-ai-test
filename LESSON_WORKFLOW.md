# Lesson Workflow

The current test project lives at the repository root. The numbered lesson
projects are available in Git history. Update the root suite as new coverage is
added.

## Lesson descriptions and images

The lesson description files in `opisy_lekcji/` are maintained in the sibling repository `../visuals-ai-testers`.

Use that repository as the single source of truth for:
- `opis_lekcji.md`
- `codex-podsumowanie-sesji.md`
- transcripts and prompts
- rendered lesson images in `opisy_lekcji/<lesson>/images/`

This repository consumes those files as published course materials. After updating a lesson in `visuals-ai-testers`, sync it here with:

```bash
cd ../visuals-ai-testers
./sync-opisy-do-ai-testers-api.sh
```

If you only want one lesson:

```bash
cd ../visuals-ai-testers
./sync-opisy-do-ai-testers-api.sh l1-signin
```

## Historical workflow for numbered lesson folders

When a lesson is finished and the next lesson should continue from it:

1. Copy the completed lesson folder into the next lesson folder.

   This copy must include `.env` so the next lesson has the same local environment configuration.

   ```bash
   rsync -a --delete \
     --exclude node_modules \
     --exclude playwright-report \
     --exclude test-results \
     l1/ l2/
   ```

2. Revert the previous lesson folder to the state it should keep in the repository.

   This step is required when the source lesson should remain as an earlier checkpoint. Do it after the target lesson has been copied, so the completed work is preserved in the next lesson before the source folder is reset.

   If the source lesson should return to its last committed state, restore the tracked files and remove the untracked files that were only created for the promoted work:

   ```bash
   git restore -- <source-lesson>
   git clean -fd -- <source-lesson>
   ```

   If the source lesson should keep a custom starter state instead of its committed state, remove only the files that do not belong to that checkpoint.

   For example, `l1` is the starter project. After promoting its finished work to `l2`, remove the generated implementation files from `l1` and keep only its starter files:

   ```bash
   rm -rf \
     l1/.gitignore \
     l1/httpclients \
     l1/playwright.config.ts \
     l1/support \
     l1/tests \
     l1/types
   ```

3. Verify the target lesson still works, then verify the source lesson if it has a runnable test suite.

   ```bash
   cd <target-lesson>
   npm test
   ```
