# Lekcja 10: Skill do eksploracyjnej automatyzacji API

## Cel lekcji

Celem lekcji jest pokazanie, jak z powtarzalnego workflow pracy z Codexem zrobić repozytoryjny skill i użyć go do dalszego rozwoju testów API.

W tej lekcji ważne są dwa tematy:

- przeniesienie zasad pracy do `.codex/skills/api-testing-skill`,
- użycie tego skilla przy kolejnych endpointach w `l9`.

Efektem nie jest tylko nowy zestaw testów. Efektem jest też lepszy proces, który wymusza eksplorację przed implementacją.

## Materiały z lekcji

- [codex-podsumowanie-sesji.md](codex-podsumowanie-sesji.md)

## Co było punktem startowym?

Punktem startowym był stan po lekcji o eksploracyjnej automatyzacji API.

Projekt miał już:

- folder `l9` jako checkpoint po poprzedniej lekcji,
- `api-test-plan.md` z listą kolejnych endpointów,
- testy auth, OpenAPI, traffic, products i promptów,
- materiał `automation-workflow.md` opisujący ręczny workflow: eksploracja, plan, implementacja, review.

Ten workflow był już przydatny, ale nie był jeszcze formalnie zapisany jako skill Codexa.

## Pattern / główna idea z lekcji

Główna idea brzmi:

```text
jeśli workflow powtarza się w kilku sesjach, warto zapisać go jako skill
```

Skill działa jak lokalna instrukcja operacyjna. Dzięki temu Codex nie musi za każdym razem odtwarzać zasad z rozmowy lub z pamięci kontekstu. W tym przypadku skill mówi, że przed dodaniem testów API trzeba:

- przeczytać plan testów dla aktywnego folderu,
- sprawdzić `api-docs.json`,
- przejrzeć backend, jeśli kod jest dostępny,
- wykonać eksploracyjne requesty do żywej aplikacji,
- zapisać wyniki eksploracji w `api-test-plan.md`,
- dopiero potem pisać klientów i testy Playwright.

## Dlaczego skill został poprawiony w trakcie lekcji?

Pierwsza wersja skilla opisywała workflow, ale była zbyt miękka w jednym miejscu: eksploracja była zalecana, a nie wymagana.

W trakcie pracy w `l9` wyszło, że Codex potrafi przejść od kontraktu i backendu prosto do implementacji testów. To jest szybkie, ale omija ważny etap: ręczne potwierdzenie zachowania żywego API.

Dlatego skill został zaostrzony:

- eksploracja stała się obowiązkową bramką przed implementacją,
- wyniki eksploracji muszą trafić do `api-test-plan.md`,
- code review backendu jest jawnie wskazane jako część przygotowania,
- eksploracyjne testy mają być wykonywane przez `curl`, a nie przez tymczasowe specy Playwright.

## Co zmienia się w projekcie?

Dodano repozytoryjny skill:

- `.codex/skills/api-testing-skill/SKILL.md`,
- `.codex/skills/api-testing-skill/agents/openai.yaml`.

W `l9` dodano testy dla:

- `GET /api/v1/users`,
- `GET /api/v1/users/{username}`,
- `GET /api/v1/cart`,
- `DELETE /api/v1/cart`,
- `POST /api/v1/qr/create`.

Dodano lub rozszerzono klientów:

- `UsersClient`,
- `CartClient`,
- `QrClient`.

Dodano typy DTO:

- `CartResponse`,
- `CartItemResponse`,
- `CreateQrRequest`,
- `CreateQrValidationErrorResponse`.

`api-test-plan.md` został zaktualizowany o wyniki eksploracji, status endpointów i komendy walidacyjne.

## Co było szczególne przy endpointcie QR?

Endpoint `POST /api/v1/qr/create` zwraca binarną odpowiedź `image/png`, a nie JSON.

Test nie powinien porównywać całego obrazu bajt po bajcie. Stabilniejsze są asercje strukturalne:

- status `200`,
- `content-type` zawiera `image/png`,
- odpowiedź ma sygnaturę PNG,
- obraz ma wymiary `400 x 400`.

Eksploracja pokazała też ważny detal: request walidacyjny dla pustego tekstu powinien używać `Accept: image/png`, zgodnie z kontraktem endpointu. Przy `Accept: application/json` zaobserwowano rozbieżne zachowanie, którego nie utrwalono jako test regresji.

## Dlaczego to jest ważne?

Ta lekcja pokazuje, że automatyzacja z AI nie polega tylko na generowaniu kolejnych plików testowych.

Dojrzały workflow powinien:

- zapisywać decyzje w repozytorium,
- wymuszać eksplorację przed kodem,
- odróżniać kontrakt od przypadkowego zachowania,
- chronić projekt przed tymczasowymi testami eksploracyjnymi,
- aktualizować plan API po każdej zmianie.

Skill jest sposobem na utrwalenie tych zasad. Dzięki temu kolejna sesja Codexa zaczyna z lepszym procesem, a nie tylko z większą liczbą testów.

## Źródła

- [Playwright, API testing](https://playwright.dev/docs/api-testing)
- [Playwright, Test fixtures](https://playwright.dev/docs/test-fixtures)
- [OpenAPI Specification](https://spec.openapis.org/oas/latest.html)
- [curl documentation](https://curl.se/docs/)
