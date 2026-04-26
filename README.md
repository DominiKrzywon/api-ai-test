# README

This project is intended for course participants, so its structure is non-standard.

Tasks are organised in separate folders. Each project in the `l1`, `l2`, and subsequent folders should be treated as independent. When working on a new task, the previous one is copied and used as the starting point for the next folder.

## Lesson description flow

Lesson descriptions in `opisy_lekcji/` are not the authoring source of truth for this repository.

They are authored and maintained in the sibling repository:

```text
../visuals-ai-testers/opisy_lekcji/
```

That repository also contains the Remotion source used to generate lesson images.

This repository should treat `opisy_lekcji/` as a published copy for course participants:
- read it here
- ship it here
- do not manually edit it here unless you are intentionally making a temporary local adjustment that will also be applied in `visuals-ai-testers`

To update lesson descriptions here, sync them from the source repository:

```bash
cd ../visuals-ai-testers
./sync-opisy-do-ai-testers-api.sh
```

The API documentation is included in this project in the `api-docs.json` file.

We test the publicly available website: [https://awesome.byst.re](https://awesome.byst.re).

The backend source code is also publicly available one directory above, in the `test-secure-backend` folder.

Swagger is publicly available as well, so it can be checked when needed. [https://awesome.byst.re/swagger-ui/index.html](https://awesome.byst.re/swagger-ui/index.html)

The login endpoint can be checked with `curl`:

```bash
curl -X POST 'https://awesome.byst.re/api/v1/users/signin' \
  -H 'Content-Type: application/json' \
  --data '{"username":"slaweczek","password":"slaweczek"}'
```
