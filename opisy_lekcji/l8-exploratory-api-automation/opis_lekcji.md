# Lekcja 9: Eksploracja API przed automatyzacją

## Cel lekcji

Celem lekcji jest pokazanie workflow, w którym automatyzacja testów API nie zaczyna się od pisania kodu.

Najpierw robimy eksplorację:

- sprawdzamy plan testów,
- czytamy OpenAPI,
- patrzymy na istniejące wzorce w projekcie,
- wykonujemy requesty do żywej aplikacji,
- dopiero potem planujemy i implementujemy testy.

W tej lekcji pokrywamy osiem endpointów z obszarów traffic, products i user prompts.

## Materiały z lekcji

- [implementation-plan.md](implementation-plan.md)
- [codex-podsumowanie-sesji.md](codex-podsumowanie-sesji.md)
- [bug-report.md](bug-report.md)
- [automation-workflow.md](automation-workflow.md)

## Co było punktem startowym?

Punktem startowym był folder `l8`, zbudowany na stanie po poprzedniej lekcji.

Projekt miał już:

- testy rejestracji i logowania,
- fixture zalogowanego użytkownika,
- cleanup danych testowych,
- testy refresh i logout,
- testy OpenAPI i Swagger UI,
- `api-test-plan.md` z kolejnością dalszego pokrycia endpointów.

Następny fragment planu obejmował osiem endpointów:

- publiczne endpointy traffic,
- autoryzowane endpointy produktów,
- autoryzowane endpointy promptów użytkownika.

## Pattern / główna idea z lekcji

Najważniejszy pattern to:

```text
eksploracja -> notatki z eksploracji -> plan implementacji -> automatyzacja -> review i poprawki
```

To zmienia rolę AI w pracy testera. Codex nie tylko pisze testy, ale może też:

- przeczytać dokumentację,
- porównać ją z żywym API,
- znaleźć rozbieżności,
- zaproponować, co warto testować,
- odróżnić stabilny kontrakt od podejrzanego zachowania,
- przygotować bug report.

## Dlaczego eksploracja jest ważna?

Gdyby testy powstały od razu na podstawie samego OpenAPI, łatwo byłoby pominąć ważne detale.

W tej sesji eksploracja pokazała, że endpointy promptów mają nietypowe zachowanie:

- zbyt długi prompt zwraca `400`, mimo że OpenAPI nie dokumentuje tego statusu,
- body z błędnym polem zwraca `200` i zapisuje `null`.

Pierwsze zachowanie nadaje się do testu, bo wygląda jak realna walidacja limitu 5000 znaków.

Drugie zachowanie wygląda jak błąd produktu. Dlatego nie zostało dodane jako test regresji. Zamiast tego powstał osobny [bug-report.md](bug-report.md).

## Co zmienia się w projekcie?

W `l8` dodano klientów:

- `TrafficClient`,
- `ProductsClient`,
- nowe metody promptów w `UsersClient`.

Dodano typy DTO:

- traffic info,
- traffic logs,
- product,
- chat system prompt,
- tool system prompt.

Dodano testy dla:

- `GET /api/v1/traffic/info`,
- `GET /api/v1/traffic/logs`,
- `GET /api/v1/products`,
- `GET /api/v1/products/{id}`,
- `GET /api/v1/users/chat-system-prompt`,
- `PUT /api/v1/users/chat-system-prompt`,
- `GET /api/v1/users/tool-system-prompt`,
- `PUT /api/v1/users/tool-system-prompt`.

W `api-test-plan.md` zapisano wyniki eksploracji i oznaczono te endpointy jako ukończone.

## Stabilne i niestabilne asercje

Lekcja dobrze pokazuje różnicę między asercją dokładną i strukturalną.

Dla `GET /api/v1/traffic/info` odpowiedź jest deterministyczna, więc test może sprawdzić dokładne wartości:

```text
webSocketEndpoint
topic
description
```

Dla `GET /api/v1/traffic/logs` dane są dynamiczne, bo zależą od ruchu w aplikacji. Test powinien więc sprawdzić:

- status `200`,
- format JSON,
- pola paginacji,
- typy najważniejszych pól w logach,
- maksymalny rozmiar strony.

Nie powinien zakładać konkretnej liczby logów ani konkretnej kolejności zdarzeń.

## Testujemy kontrakt, nie bug

Ważny wniosek z lekcji:

```text
nie każde zaobserwowane zachowanie powinno zostać testem automatycznym
```

Jeśli zachowanie wygląda jak bug, test automatyczny mógłby przypadkowo utrwalić problem jako wymaganie. Wtedy zespół naprawiający backend miałby test, który broni błędnego zachowania.

Dlatego błędne pole w promptach zostało opisane jako bug report, a testy pokrywają:

- poprawny zapis,
- utrwalenie wartości po `GET`,
- brak autoryzacji,
- walidację zbyt długiego prompta.

## Dlaczego to jest ważne?

Ta lekcja pokazuje dojrzalszy sposób pracy z automatyzacją API.

Tester nie jest tylko osobą, która zamienia endpointy w testy. Tester:

- sprawdza kontrakt,
- bada rzeczywiste zachowanie,
- decyduje, które obserwacje są stabilne,
- oddziela regresję od buga,
- aktualizuje plan,
- zostawia zespół z jasnym bug reportem.

To szczególnie ważne przy pracy z AI, bo model może bardzo szybko wygenerować dużo testów. Bez eksploracji i review szybkość może prowadzić do utrwalania złych założeń.

## Źródła

- [Playwright, API testing](https://playwright.dev/docs/api-testing)
- [Playwright, Fixtures](https://playwright.dev/docs/test-fixtures)
- [OWASP REST Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html)
- [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
