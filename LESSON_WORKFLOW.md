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

   For the current training setup, `l1` is the starter project. After promoting its finished work to `l2`, remove the generated implementation files from `l1` and keep only its starter files:

Example command (will be different for each lesson):
   ```bash
   rm -rf \
     l1/.gitignore \
     l1/httpclients \
     l1/playwright.config.ts \
     l1/support \
     l1/tests \
     l1/types
   ```

3. Verify the target lesson still works.

   ```bash
   cd l2
   npm test
   ```

## Current Promotion

The current `l1` API testing setup was promoted to `l2`. The `l1` folder was then restored to its starter state.
