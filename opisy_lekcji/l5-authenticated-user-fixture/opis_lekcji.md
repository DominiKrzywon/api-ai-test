# Lekcja 6: Fixture zalogowanego użytkownika

![Lekcja 6 — Fixture zalogowanego użytkownika](images/l6-title.png)

## Cel lekcji

Celem tej lekcji jest przygotowanie reużywalnego fixture Playwright dla testów endpointów wymagających zalogowania.

Punktem wejścia jest standardowy flow JWT:

1. użytkownik się rejestruje,
2. użytkownik się loguje,
3. aplikacja zwraca token JWT,
4. token trafia do nagłówka `Authorization: Bearer ...`,
5. dopiero wtedy można odpytywać endpointy chronione.

W tej lekcji budujemy pod to mały framework testowy i zaczynamy od endpointu:

```text
GET /api/v1/users/me
```

## Materiały z lekcji

- [Wideo na Vimeo](https://vimeo.com/1197153037)
- [implementation-plan.md](implementation-plan.md)
- [codex-podsumowanie-sesji.md](codex-podsumowanie-sesji.md)

## Co było punktem startowym?

Punktem startowym był folder `l5`, w którym były już:

- testy `signin` i `signup`,
- generator użytkowników,
- klient auth,
- konfiguracja przez `.env`,
- testy OpenAPI i Swagger UI.

Brakowało jednak wspólnego mechanizmu dla endpointów wymagających JWT. Bez takiego mechanizmu każdy kolejny test musiałby ręcznie:

- tworzyć użytkownika,
- logować go,
- wyciągać token,
- przygotowywać dane do asercji.

To szybko prowadziłoby do duplikacji i chaotycznego setupu.

## Pattern 1: najpierw eksploracja JWT

![Flow JWT w testach API](images/l6-jwt-flow.jpg)

Zanim prosimy agenta o implementację fixture, najpierw każemy mu sprawdzić, jak naprawdę działa JWT flow w aplikacji.

To jest bardzo ważny krok. Sam fakt, że `api-docs.json` deklaruje security, nie oznacza jeszcze, że wszystko działa dokładnie tak samo na żywym środowisku.

W tej lekcji agent potwierdza, że:

- login rzeczywiście zwraca token JWT,
- token ma poprawny format,
- token działa na endpointach wymagających autoryzacji,
- brak tokena daje `401`,
- błędny token też daje `401`, ale z innym komunikatem.

To daje nam dwa zyski naraz:

- sprawdzamy produkt,
- agent sam dociąga sobie kontekst przed implementacją.

## Dlaczego fixture jest tu tak ważny?

![Fixture jako wspólny setup zalogowanego użytkownika](images/l6-fixture.jpg)

Fixture w Playwright pozwala wstrzykiwać do testu przygotowany stan.

Do tej pory korzystaliśmy głównie z wbudowanych fixture, takich jak:

- `request`,
- `page` w projektach UI.

W tej lekcji tworzymy własny fixture projektowy, który zwraca:

- dane świeżo utworzonego użytkownika,
- token JWT gotowy do użycia w kolejnych testach.

To jest bardzo ważny fragment frameworku testowego, bo będzie używany przez wiele kolejnych speców. Właśnie dlatego warto podejść do niego ostrożnie, iteracyjnie i z review.

## Pattern 2: ważny kod najpierw planujemy

![Eksploracja, plan, implementacja i review](images/l6-plan.jpg)

Ponieważ fixture staje się elementem "core" naszego testowego frameworku, nie przechodzimy od razu do implementacji.

Najpierw:

- prosimy agenta o eksplorację,
- prosimy o ocenę zachowania JWT,
- tworzymy `implementation-plan.md`,
- reviewujemy plan,
- dopiero potem zlecamy implementację.

To bardzo dobry pattern przy kodzie, który później będzie wykorzystywany w wielu miejscach. Im bardziej centralny element systemu, tym bardziej opłaca się spędzić chwilę na analizie przed pisaniem.

## Jak działa fixture?

![Implementacja fixture w projekcie testowym](images/l6-implementation.jpg)

Fixture przygotowuje użytkownika per test:

1. generuje dane użytkownika,
2. wykonuje `signup`,
3. wykonuje `signin`,
4. waliduje odpowiedź logowania,
5. zwraca do testu użytkownika i JWT.

To daje testom prosty interfejs:

```ts
authenticatedUser.user
authenticatedUser.token
```

Dzięki temu test scenariusza może skupić się na tym, co sprawdza endpoint, zamiast za każdym razem budować cały setup autoryzacji od zera.

## Pierwszy endpoint chroniony: `/users/me`

Na początku pokrywamy:

```text
GET /api/v1/users/me
```

Testy są uporządkowane według kodów odpowiedzi:

- `200` dla poprawnego JWT,
- `401` dla braku tokena,
- `401` dla błędnego tokena.

To jest ważne, bo endpoint nie ma sensownego `400` ani `404` wynikającego z parametrów czy body. Nie tworzymy sztucznych scenariuszy tylko po to, żeby mieć więcej przypadków.

## Review i dopasowanie do stylu projektu

Po pierwszej implementacji kod został jeszcze dopracowany.

Najważniejsze poprawki:

- `UsersClient` został inicjalizowany w `beforeEach`,
- asercje odpowiedzi `200` zostały wydzielone do osobnej metody.

To pokazuje ważny pattern: agent może dostarczyć działające rozwiązanie, ale my nadal dbamy o lokalny styl projektu i o to, żeby testy były czytelne.

## Dlaczego to jest ważne?

Ta lekcja buduje fundament pod całą dalszą część projektu.

Gdy mamy fixture zalogowanego użytkownika:

- łatwiej pisać testy endpointów chronionych,
- testy stają się krótsze,
- setup jest spójny,
- łatwiej utrzymać porządek przy kolejnych lekcjach.

To jest też dobry przykład pracy z AI przy ważnym kodzie infrastrukturalnym: dużo eksploracji, plan, implementacja, refaktoryzacja i dopiero potem uznanie zmiany za gotową.

## Źródła

- [Playwright, Fixtures](https://playwright.dev/docs/test-fixtures)
- [Playwright, API testing](https://playwright.dev/docs/api-testing)
- [JWT Introduction](https://jwt.io/introduction)
- [RFC 6750, Bearer Token Usage](https://www.rfc-editor.org/rfc/rfc6750)
