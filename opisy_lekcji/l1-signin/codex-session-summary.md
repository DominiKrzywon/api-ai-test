# Podsumowanie pracy z Codex

## Po co była ta sesja?

Celem sesji było użycie Codex do przygotowania pierwszych testów API w projekcie Playwright.

Nie zaczęliśmy od ręcznego pisania testów. Najpierw przygotowaliśmy dobry prompt, w którym opisaliśmy:

- gdzie znajduje się projekt,
- jaki endpoint chcemy przetestować,
- że dokumentacja API jest już w repozytorium,
- że przed pisaniem testów agent ma użyć `curl`,
- że testy UI mają zostać usunięte,
- że testy API mają być uruchomione i mają przechodzić,
- że kod ma być podzielony na sensowne moduły,
- że testy mają być uporządkowane według kodów odpowiedzi.

To jest przykład pracy AI-first: agent dostaje nie tylko zadanie, ale też sposób pracy i kryteria jakości.

## Prompt wklejony do Codex

```text
You are working in a new Playwright project, and the current working directory is `L1`.

Your task is to turn this project into a clean, maintainable API testing setup for the **user sign-in / login endpoint**.

Requirements:

* The project documentation is already present in the repository. Use it as the source of truth.
* Before writing tests, first **explore the login endpoint with `curl`**:

  * find the relevant endpoint details in the project documentation,
  * call it with `curl`,
  * verify that it is reachable,
  * verify that the actual behaviour matches the documentation,
  * inspect request/response shape, headers, status codes, and any useful edge cases.
* Use these valid credentials for successful login testing:

  * username: `slaweczek`
  * password: `slaweczek`

Implementation expectations:

* Remove the default / starter **UI tests** that are currently in the project and are no longer needed.
* Create **API tests** for the login endpoint using Playwright.
* Do not put everything in one file.
* Use good Playwright and test automation practices:

  * clear project structure,
  * reusable helpers/utils where appropriate,
  * an HTTP/API client abstraction if useful,
  * readable naming,
  * maintainable and extensible code,
  * sensible assertions,
  * avoid duplication.
* Keep the codebase high quality and production-like.

Test design requirements:

* Organise the test cases by **HTTP response code in ascending order**.
* Start from the lower successful / client response codes and keep them ordered numerically, for example:

  * `200`
  * `400`
  * `401`
* Cover the realistic scenarios supported by the endpoint and documentation.
* Include positive and negative cases where appropriate.

Execution requirements:

* After implementing the tests, **run them**.
* Fix any issues needed so that the tests **pass successfully**.
* Make sure the final solution is working, not just generated.

Deliverables:

* Update the project files as needed.
* Ensure the resulting structure is clean and easy to extend with more API endpoints later.
* At the end, provide a concise summary of:

  * what was changed,
  * which files were added/updated/removed,
  * what `curl` exploration confirmed,
  * and the final test run result.
```

## Co zrobił Codex?

Codex najpierw zebrał kontekst z projektu:

- przeczytał `README.md`,
- odczytał `api-docs.json`,
- sprawdził strukturę projektu Playwright,
- znalazł endpoint `POST /api/v1/users/signin`.

Następnie wykonał eksplorację endpointu przez `curl`. Dopiero po tym zaczął pisać testy.

To jest ważne, bo agent nie powinien tworzyć testów wyłącznie na podstawie przypuszczeń. Dokumentacja mówi, jak API powinno działać, ale `curl` pokazuje, jak API faktycznie zachowuje się w działającym środowisku.

## Co potwierdził curl?

Codex potwierdził, że endpoint:

```text
POST https://awesome.byst.re/api/v1/users/signin
```

działa dla danych:

```text
username: slaweczek
password: slaweczek
```

Najważniejsze obserwacje:

- poprawne dane zwracają `200`,
- odpowiedź `200` zawiera dane sesji, m.in. token, refresh token, username, dane profilu i role,
- zbyt krótkie pola zwracają `400` z komunikatami walidacyjnymi,
- niepoprawne, ale poprawnie zbudowane dane logowania zwracają `422`,
- odpowiedzi są zwracane jako JSON,
- odpowiedzi mają nagłówki zabezpieczające przed cache'owaniem.

Codex zauważył też, że część nietypowych requestów może zwracać `401`, ale główne testy oparł na scenariuszach zgodnych z dokumentacją endpointu.

## Jaki kod powstał?

Zamiast wrzucić wszystko do jednego pliku, Codex przygotował strukturę, którą można rozwijać w kolejnych lekcjach:

- `playwright.config.ts` - konfiguracja Playwright dla testów API,
- `httpclients/auth-client.ts` - klient HTTP dla logowania,
- `support/config.ts` - konfiguracja i dane logowania,
- `support/assertions/http.ts` - wspólne asercje HTTP,
- `types/auth.ts` - typy requestów i response'ów,
- `tests/api/users/signin.spec.ts` - testy endpointu signin.

Taki podział pomaga utrzymać testy czytelne. Specyfikacja testowa opisuje scenariusze, a szczegóły techniczne requestów, typów i wspólnych asercji są przeniesione do osobnych plików.

## Jakie testy powstały?

Testy zostały uporządkowane według kodów odpowiedzi:

```text
200
400
422
```

Zakres testów:

- `200` - poprawne logowanie zwraca dane sesji,
- `400` - zbyt krótkie dane wejściowe zwracają błędy walidacji,
- `422` - niepoprawne dane logowania zwracają błąd uwierzytelnienia.

To pokazuje praktyczne zastosowanie zasady z kursu: testy układamy według response code rosnąco, żeby łatwiej czytać specyfikację.

## Co poprawiliśmy po pierwszej wersji?

Po wygenerowaniu pierwszej wersji kodu wykonaliśmy krótkie review i doprecyzowaliśmy strukturę.

Poprawki:

- `AuthClient` został inicjalizowany w `beforeEach`,
- klient HTTP został przeniesiony do folderu `httpclients`,
- kod pomocniczy został przeniesiony do folderu `support`,
- testy zostały zostawione w katalogu `tests/api/users`.

To pokazuje, że praca z agentem jest iteracyjna. Pierwsza odpowiedź nie musi być końcem pracy. Warto czytać wynik, zadawać krótkie pytania i poprawiać strukturę małymi krokami.
