# Zadanie: test publicznej dokumentacji OpenAPI

Przygotuj testy API w Playwright, które sprawdzą, czy publiczna dokumentacja OpenAPI jest dostępna i czy opisuje oczekiwane reguły autoryzacji.

Użyj publicznego endpointa:

```text
GET /v3/api-docs
```

Ten endpoint nie wymaga autoryzacji JWT.

## Jak pracować z agentem AI

W tym zadaniu użyj agenta AI do rozwiązania problemu, ale nie zaczynaj od polecenia "napisz test".

Przejdź przez cały workflow:

1. Najpierw zapytaj agenta, jak podszedłby do tego zadania.
2. Poproś agenta, żeby przed implementacją sprawdził endpoint przez `curl`.
3. W trakcie planowania albo review zapytaj, czy warto wydzielić utilsy/helpery do parsowania i sprawdzania JSON-a.
4. Dopiero potem poproś agenta o implementację testów.
5. Po implementacji poproś agenta o review aktualnego diffu.
6. Upewnij się, że agent uruchomił nowe testy i potem cały zestaw testów.

Chodzi o przećwiczenie pracy z agentem jako partnerem technicznym:

- najpierw konsultacja,
- potem eksploracja,
- następnie implementacja,
- na końcu review.

## Curl, jq i eksploracja

Przed implementacją zadania warto poprosić agenta o eksplorację endpointa.

Dobry prompt może zawierać prośbę o użycie:

```text
curl
jq
```

`curl` pozwala szybko sprawdzić odpowiedź HTTP, a `jq` pomaga pracować z JSON-em w terminalu. Dla endpointa `/v3/api-docs` to szczególnie przydatne, bo odpowiedź jest duża i zawiera wiele ścieżek, metod HTTP oraz reguł security.

Warto też zapytać agenta, czy w testach przydadzą się helpery do parsowania i sprawdzania JSON-a. Nie chodzi o tworzenie abstrakcji na siłę, tylko o świadomą decyzję: jeśli helper upraszcza testy, warto go dodać; jeśli zaciemnia prosty test, lepiej zostać przy bezpośrednich asercjach.

## Wymagania

Napisz test API w Playwright, który:

1. Wysyła `GET /v3/api-docs`.
2. Sprawdza, że status odpowiedzi to `200`.
3. Sprawdza, że odpowiedź jest JSON-em.
4. Parsuje body odpowiedzi jako JSON.
5. Sprawdza, że pole `openapi` istnieje i zaczyna się od `3.`.
6. Sprawdza, że `info.title` istnieje.
7. Sprawdza, że `paths["/api/v1/users/signin"]` istnieje.
8. Sprawdza, że `paths["/api/v1/users/password/forgot"]` istnieje.
9. Sprawdza, że endpointy chronione deklarują `bearerAuth`.
10. Sprawdza, że endpointy publiczne, takie jak signin i forgot password, nie wymagają `bearerAuth`.

## Sugerowany endpoint chroniony

Użyj przynajmniej jednego endpointa chronionego z dokumentacji OpenAPI, na przykład:

```text
/api/v1/users/me
```

Operacja powinna deklarować security podobne do:

```json
[
  {
    "bearerAuth": []
  }
]
```

## Endpointy publiczne do sprawdzenia

Te endpointy nie powinny wymagać `bearerAuth`:

```text
POST /api/v1/users/signin
POST /api/v1/users/password/forgot
```

## Sugerowana nazwa testu

```text
OpenAPI docs expose expected public and protected API contract
```

## Opcjonalne rozszerzenie

Dodaj osobny smoke test dla Swagger UI:

```text
GET /swagger-ui/index.html
```

Sprawdź, że:

- status HTTP to `200`,
- odpowiedź jest HTML-em,
- body odpowiedzi zawiera `Swagger UI`.

## Review po implementacji

Po wygenerowaniu kodu poproś agenta o review, na przykład:

```text
Analyse current git diff changes. Is it safe to commit them? Perform a code review. Can things be simplified? Check whether JSON parsing/assertion helpers would make sense here.
```

W review zwróć uwagę szczególnie na:

- czy test jest czytelny,
- czy asercje są konkretne,
- czy kod nie duplikuje niepotrzebnie parsowania JSON-a,
- czy ewentualne helpery faktycznie upraszczają test,
- czy testy zostały uruchomione.
