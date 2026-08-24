# Plan implementacji: fixture uwierzytelnionego użytkownika i `GET /users/me`

> Status: zaimplementowano i zweryfikowano 2026-08-24. Nowy spec: 3/3 testy zaliczone; pełna suite `l5`: 12/12 testów zaliczonych.

## Cel

Stworzyć test-scoped fixture Playwrighta, który dla testu:

1. generuje unikalne dane użytkownika przez `UserGenerator.generateUser()`,
2. rejestruje użytkownika,
3. loguje go,
4. udostępnia testowi wygenerowane dane użytkownika oraz JWT,
5. po teście usuwa utworzone konto.

Pierwszym konsumentem fixture będzie pokrycie `GET /api/v1/users/me` dla odpowiedzi `200` i głównych wariantów `401`.

## Zweryfikowany kontrakt

| Operacja | Oczekiwany wynik potwierdzony live |
| --- | --- |
| `POST /api/v1/users/signup` | `201`, pusta odpowiedź |
| `POST /api/v1/users/signin` | `200`, odpowiedź zawiera JWT i refresh token |
| `GET /api/v1/users/me` z JWT | `200`, dane wygenerowanego użytkownika i `ROLE_CLIENT` |
| `GET /api/v1/users/me` bez JWT | `401`, komunikat `Unauthorized` |
| `GET /api/v1/users/me` z niepoprawnym JWT | `401`, komunikat `Invalid or expired token` |
| `DELETE /api/v1/users/{username}/right-to-be-forgotten` | `204` dla usunięcia użytkownika utworzonego przez fixture |

Odpowiedzi `/users/me` są JSON-em, mają politykę `no-store`, a odpowiedź `200` zawiera pola `id`, `username`, `email`, `roles`, `firstName` oraz `lastName`.

## Planowane zmiany

### 1. Fixture `fixtures/authenticated-user.ts`

- Zdefiniować publiczny typ `AuthenticatedUser`:

```ts
interface AuthenticatedUser {
  user: SignupRequest;
  token: string;
}
```

- Rozszerzyć bazowy `test` z `@playwright/test` o fixture `authenticatedUser`.
- W setupie fixture zainicjalizować `AuthClient` i `UsersClient` przy użyciu przekazanego `request`.
- Zachować w callbacku fixture trzy krótkie kroki biznesowe: `registration`, `login` i `deletion`.
- Wygenerować użytkownika przez istniejący `UserGenerator`.
- Zarejestrować użytkownika i sprawdzić status `201`, brak treści oraz politykę cache.
- Zalogować tego samego użytkownika i sprawdzić status `200`, JSON, politykę cache, zgodność podstawowych danych użytkownika i strukturę JWT.
- Przekazać do testu wyłącznie `{ user, token }`; refresh token pozostaje poza zakresem tego fixture.
- Po `await use(...)` usunąć konto przez endpoint right-to-be-forgotten i wymagać statusu `204`. Kod po `use` jest standardowym teardownem fixture Playwrighta.
- Wyeksportować rozszerzone `test` oraz `expect`, aby testy korzystające z fixture miały jeden punkt importu.

Fixture pozostanie test-scoped i leniwy: konto będzie tworzone tylko przez testy deklarujące parametr `authenticatedUser`. Testy `401`, które go nie używają, nie utworzą użytkownika.

### 2. Klient `httpclients/users-client.ts`

Dodać `UsersClient`, inicjalizowany przez `APIRequestContext`, z metodami opisującymi akcje API:

- `getMe(token)` — poprawny nagłówek `Authorization: Bearer ...`,
- `getMeWithoutAuth()` — jawne wywołanie bez uwierzytelnienia,
- `getMeWithInvalidToken()` — jawne wywołanie z kontrolowanym niepoprawnym JWT,
- `forgetUser(username, token)` — cleanup konta utworzonego przez fixture.

Endpointy i konstrukcja nagłówków pozostaną zamknięte w kliencie, a nie powielane w testach i fixture.

### 3. Typ `types/users.ts`

Dodać `UserResponse` zgodny ze zweryfikowaną odpowiedzią:

- `id: number`,
- `username: string`,
- `email: string`,
- `roles: string[]`,
- `firstName: string`,
- `lastName: string`.

Istniejące typy `SignupRequest` i `LoginResponse` pozostaną w `types/auth.ts` i zostaną ponownie użyte.

### 4. Test `tests/api/users/me.spec.ts`

- Importować rozszerzone `test`, `expect` i typ `AuthenticatedUser` z fixture.
- Inicjalizować `UsersClient` w `test.beforeEach`, zgodnie z zasadami projektu.
- Ułożyć grupy testów rosnąco według statusu: `200`, następnie `401`.
- Stosować komentarze `// given`, `// when`, `// then`.

Planowane scenariusze:

1. `200` — fixture rejestruje i loguje wygenerowanego użytkownika; `/users/me` zwraca jego `username`, `email`, `firstName`, `lastName`, rolę `ROLE_CLIENT` oraz numeryczne `id`.
2. `401` — wywołanie bez JWT zwraca JSON z komunikatem `Unauthorized`.
3. `401` — wywołanie z niepoprawnym JWT zwraca JSON z komunikatem `Invalid or expired token`.

Każdy scenariusz sprawdzi status, typ treści i politykę `no-store`. Pola generowane i `id` będą porównywane odpowiednio do danych fixture lub strukturalnie.

### 5. Dokumentacja stanu API

Po implementacji zaktualizować `api-test-plan.md` o:

- dodany fixture, klient, typ i plik testowy,
- wyniki wąskiego testu,
- wynik całej suite `l5`,
- ewentualne rozbieżności względem zweryfikowanego kontraktu live.

## Kolejność weryfikacji

1. Uruchomić nowy test:

```powershell
npm test -- tests/api/users/me.spec.ts
```

2. Jeśli nowy test przejdzie, uruchomić całą suite lekcji:

```powershell
npm test
```

3. Przejrzeć diff oraz upewnić się, że każdy użytkownik utworzony przez fixture został usunięty również wtedy, gdy właściwy test zakończy się błędem.

## Kryteria akceptacji

- Test korzystający z `authenticatedUser` nie zależy od statycznego konta ani zmiennych z danymi istniejącego użytkownika.
- Fixture zwraca dokładnie wygenerowane dane użytkownika i działający JWT.
- JWT z fixture daje `200` na chronionym `/users/me`.
- Brak lub niepoprawny JWT daje udokumentowane `401`.
- Fixture działa bez kolizji przy równoległym uruchamianiu dzięki unikalnym danym z generatora.
- Konto utworzone przez fixture jest usuwane po teście.
- Nowy spec i cała suite `l5` przechodzą.

## Poza zakresem tej zmiany

- udostępnianie refresh tokenu przez fixture,
- testowanie odświeżania tokenu i logoutu,
- globalny `storageState` lub fixture worker-scoped,
- rozszerzanie pokrycia innych endpointów chronionych poza `/users/me`.
