# Lekcja 9: Zadanie 2 - testy kolejnych endpointów API

![Lekcja 9 - Zadanie 2](images/l9-title.webp)

## Kod startowy i rezultat

- **Zacznij od:** [`l8`](https://github.com/AI-Testers-pl/ait2api1-api-ai/tree/master/l8).
- **Po własnej próbie porównaj z:** [`l9`](https://github.com/AI-Testers-pl/ait2api1-api-ai/tree/master/l9). To oficjalne rozwiązanie i spoiler do zadania - otwórz je dopiero po wykonaniu własnej wersji.

## Dlaczego to zadanie jest ważne?

To zadanie sprawdza, czy potrafisz samodzielnie użyć frameworku, który powstał w poprzednich lekcjach. Nie zaczynasz już od pustego projektu. Masz test plan, fixture zalogowanego użytkownika, cleanup, helpery, klientów API i kilka przykładów stylu testów.

Celem nie jest więc tylko dopisanie ośmiu testów. Celem jest przećwiczenie decyzji: jak pogrupować endpointy, jak wybrać kolejność pracy, jak poprowadzić agenta, które asercje są warte utrzymania i kiedy nie zgadywać zachowania API.

## Jak myśleć przed implementacją?

Najpierw podziel endpointy na grupy. `traffic`, `products` i prompty użytkownika mają różne ryzyka testowe, więc nie powinny być traktowane jak osiem identycznych requestów.

![Najpierw pogrupuj endpointy](images/l9-endpoint-groups.webp)

Endpointy `traffic` są publiczne. To nie znaczy, że wystarczy sprawdzić status `200`. Publiczny endpoint nadal ma kontrakt: strukturę odpowiedzi, paginację, filtry albo pola, na których będzie polegał klient.

Endpointy `products` wymagają ostrożności przy `id`. Dobry test nie zgaduje identyfikatora produktu. Najpierw pobiera listę, wybiera istniejący element, a dopiero potem sprawdza szczegół. Dzięki temu test jest bardziej odporny na różnice między środowiskami.

Endpointy promptów użytkownika wymagają fixture zalogowanego użytkownika. Najważniejszy wzorzec to cykl `GET -> PUT -> GET`: odczytaj stan, zapisz nową wartość i potwierdź, że kolejny odczyt widzi zmianę. To znacznie mocniejsze niż samo sprawdzenie, że `PUT` zwrócił poprawny status.

![Cykl testu promptów](images/l9-prompt-cycle.webp)

## Jak prowadzić agenta?

Nie zaczynaj od promptu "napisz testy". Zacznij od planu. Poproś agenta, żeby przeczytał `api-test-plan.md`, sprawdził OpenAPI, wskazał, które endpointy są już pokryte, a które wymagają pracy, i zaproponował kolejność implementacji.

Potem poproś o krótką eksplorację kontraktu. Agent powinien rozpoznać, które endpointy są publiczne, które wymagają JWT, które można testować przez listę i szczegół, a które wymagają cyklu zapisu i odczytu. Dopiero po tym warto zaakceptować plan implementacji.

Po implementacji poproś o review diffu, ale nie traktuj odpowiedzi agenta jako wyroku. Review ma pomóc znaleźć problemy, a nie zastąpić Twoje czytanie kodu. Na końcu plan testów powinien zostać zaktualizowany, bo inaczej projekt traci trackowalność.

## Na co uważać w testach API?

Najczęstsze błędy w tym zadaniu wynikają z pośpiechu. Agent może sprawdzić tylko statusy, użyć hardcoded `product id`, wymieszać endpointy publiczne i chronione w nieczytelny sposób albo zapomnieć o aktualizacji planu.

![Czego pilnować w zadaniu](images/l9-pitfalls.webp)

Warto też uważać na zbyt szerokie helpery. Jeżeli agent tworzy abstrakcję tylko dla jednego przypadku, może to być niepotrzebne. Jeżeli jednak podobny wzorzec pojawia się w kilku endpointach, helper albo klient API może poprawić czytelność.

Przed uznaniem zadania za gotowe zrób krótkie self-review. Sprawdź, czy testy nie mają hardcoded product ID, czy asercje mówią coś więcej niż sam status, czy endpointy publiczne i chronione są czytelnie rozdzielone, czy cykl `PUT -> GET` naprawdę potwierdza zapis promptu, czy plan testów został zaktualizowany i czy agent nie dodał abstrakcji, których nie potrafisz uzasadnić.

Szczegółowa lista endpointów i kryteria akceptacji znajduje się w [ZADANIE.md](ZADANIE.md). Potraktuj ten plik jako kontrakt zadania, a opis lekcji jako wskazówki, jak o tym zadaniu myśleć.

## Materiały z lekcji

- [Wideo na Vimeo](https://vimeo.com/1198418199)
- [ZADANIE.md](ZADANIE.md)

## Źródła i materiały dodatkowe

- [Playwright, API testing](https://playwright.dev/docs/api-testing)
- [Playwright, Fixtures](https://playwright.dev/docs/test-fixtures)
- [Playwright, APIRequestContext](https://playwright.dev/docs/api/class-apirequestcontext)
- [OpenAPI Specification](https://spec.openapis.org/oas/latest.html)
- [OWASP API Security Testing Framework](https://owasp.org/www-project-api-security-testing-framework/)
- [OWASP REST Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html)
