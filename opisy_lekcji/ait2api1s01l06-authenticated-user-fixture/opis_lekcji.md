# Lekcja 6: Fixture zalogowanego użytkownika

![Lekcja 6 - Fixture zalogowanego użytkownika](images/l6-title.webp)

## Kod startowy i rezultat

- **Zacznij od:** [`l5`](https://github.com/AI-Testers-pl/ait2api1-api-ai/tree/master/l5) - projektu po automatyzacji kontraktu OpenAPI.
- **Rezultat po lekcji:** [`l6`](https://github.com/AI-Testers-pl/ait2api1-api-ai/tree/master/l6) - fixture `authenticatedUser`, klient użytkowników i test endpointu chronionego.

## O co naprawdę chodzi w tej lekcji?

To jest moment, w którym projekt testowy zaczyna przypominać mały framework, a nie zbiór pojedynczych speców. Do tej pory test mógł sam przygotować request, wysłać go i sprawdzić odpowiedź. Przy endpointach chronionych taki styl szybko przestaje wystarczać, bo każdy test musiałby powtarzać rejestrację, logowanie, wyciąganie tokena i budowanie nagłówka `Authorization`.

Fixture zalogowanego użytkownika jest sposobem na oddzielenie technicznego setupu od właściwego sensu testu. Test endpointu `/users/me` nie powinien czytać się jak instrukcja logowania. Powinien czytać się jak sprawdzenie zachowania: zalogowany użytkownik pyta o swoje dane i dostaje odpowiedź zgodną z tym, kim jest.

## Ścieżka AI: agent eksploruje zanim dotknie core frameworku

Kod fixture będzie używany przez wiele kolejnych testów, więc nie warto zaczynać od szybkiej implementacji. W tej lekcji agent najpierw sprawdza, jak działa JWT flow w realnym API: czy login zwraca token, czy token działa w nagłówku Bearer, jak API reaguje na brak tokena i jak reaguje na token błędny.

![Eksploracja działającego API przed implementacją](images/l6-exploration.webp)

![Flow JWT w testach API](images/l6-jwt-flow.webp)

To jest bardzo zdrowy sposób pracy z AI. Agent nie tylko wykonuje polecenie, ale sam buduje kontekst zadania. Dzięki eksploracji może zauważyć różnice między dokumentacją a live API, a człowiek może ocenić, czy plan implementacji opiera się na faktach.

Przy kodzie infrastrukturalnym warto wymagać od agenta więcej niż przy pojedynczym teście. Plan, review i dopasowanie do stylu projektu są tutaj częścią jakości. Błąd w fixture będzie powielany w wielu miejscach, więc koszt złej decyzji jest większy.

![Eksploracja, plan, implementacja i review](images/l6-plan.webp)

## Ścieżka API i Playwright: fixture jako granica odpowiedzialności

Playwright fixture pozwala wstrzyknąć do testu przygotowany stan. W testach UI często wstrzykujemy `page`. W testach API możemy wstrzyknąć stan domenowy, na przykład "świeżo utworzony i zalogowany użytkownik".

![Fixture jako wspólny setup zalogowanego użytkownika](images/l6-fixture.webp)

Najważniejsze jest to, czego fixture nie powinien robić. Nie powinien ukrywać całego scenariusza testowego. Nie powinien wykonywać requestu `/users/me` i robić asercji biznesowych za test. Powinien przygotować stan, który wiele testów może wykorzystać, a właściwe pytanie testowe powinno pozostać widoczne w specu.

W tej lekcji wybór fixture per test jest świadomy. Każdy scenariusz dostaje własnego użytkownika i własny token. To kosztuje dodatkowe requesty, ale daje izolację, działa dobrze z równoległością i przygotowuje projekt na późniejsze testy, które będą modyfikować dane użytkownika.

JWT traktujemy tutaj jak techniczny stan autoryzacji, a nie jako temat sam w sobie. Testy mają potwierdzić, że token wydany przez login pozwala odpytać endpoint chroniony, a brak lub błędny token prowadzi do `401`. Nie testujemy kryptografii JWT ani wszystkich możliwych claimów, bo to byłby inny poziom testowania.

Dobry fixture wystawia tylko to, czego test potrzebuje do wyrażenia intencji: tożsamość użytkownika, kontekst autoryzacji taki jak token oraz dane potrzebne później do cleanupu. Mechanika `signup` i `signin` powinna zostać wewnątrz warstwy setupu. Fixture nie powinien ukrywać endpointu testowanego przez spec, wykonywać asercji biznesowych ani robić testu tak abstrakcyjnego, że czytelnik przestaje widzieć sprawdzane zachowanie.

![Implementacja fixture w projekcie testowym](images/l6-implementation.webp)

## Jak przenieść ten wzorzec do własnego projektu?

Gdy kilka testów powtarza ten sam setup, zastanów się, czy nie opisujesz ukrytego stanu domenowego. "Zalogowany użytkownik", "klient z koszykiem", "konto z aktywną subskrypcją" albo "projekt z uprawnieniami admina" często zasługują na własny fixture.

Projektując taki fixture, nazwij stan językiem biznesowym, ale implementuj go technicznie jasno. Test powinien widzieć intencję, a helper powinien brać na siebie szczegóły requestów. Przy kodzie współdzielonym poproś agenta o plan i review, bo taki kod będzie później kształtował styl całego suite.

![Najważniejsze wnioski z lekcji](images/l6-recap.webp)

## Materiały z lekcji

- [Wideo na Vimeo](https://vimeo.com/1197153037)
- [implementation-plan.md](implementation-plan.md)
- [codex-podsumowanie-sesji.md](codex-podsumowanie-sesji.md)

## Źródła i materiały dodatkowe

- [Playwright, Fixtures](https://playwright.dev/docs/test-fixtures)
- [Playwright, API testing](https://playwright.dev/docs/api-testing)
- [Playwright, APIRequestContext](https://playwright.dev/docs/api/class-apirequestcontext)
- [JWT Introduction](https://jwt.io/introduction)
- [RFC 7519, JSON Web Token](https://www.rfc-editor.org/rfc/rfc7519)
- [RFC 6750, Bearer Token Usage](https://www.rfc-editor.org/rfc/rfc6750)
- [OWASP, Testing JSON Web Tokens](https://owasp.org/www-project-web-security-testing-guide/latest/4-Web_Application_Security_Testing/06-Session_Management_Testing/10-Testing_JSON_Web_Tokens)
