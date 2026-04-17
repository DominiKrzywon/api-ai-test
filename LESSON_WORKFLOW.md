# Lesson Workflow

Each lesson folder is an independent project. A new lesson should start from the completed state of the previous lesson.

## Promote a Lesson

When a lesson is finished and the next lesson should continue from it:

1. Copy the completed lesson folder into the next lesson folder.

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

## Current Promotion

The `l2` API testing setup was promoted to `l3`, and `l2` was reverted to its previous checkpoint after the copy.

The current `l3` API testing setup was promoted to `l4`, and `l3` was reverted to its previous committed checkpoint after the copy.

The current `l4` OpenAPI testing setup was promoted to `l5`, and `l4` was reverted to its previous committed checkpoint after the copy.
