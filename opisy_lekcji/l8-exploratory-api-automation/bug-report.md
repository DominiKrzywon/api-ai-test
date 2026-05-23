# Bug report: endpointy promptów akceptują błędne pole i zapisują null

## Podsumowanie

Endpointy `PUT /api/v1/users/chat-system-prompt` i `PUT /api/v1/users/tool-system-prompt` akceptują JSON, który nie zawiera oczekiwanego pola. API zwraca `200 OK` i zapisuje `null` jako prompt, zamiast odrzucić request jako niepoprawny.

## Dotknięte endpointy

- `PUT /api/v1/users/chat-system-prompt`
- `PUT /api/v1/users/tool-system-prompt`

## Środowisko

- API: `https://awesome.byst.re`
- Data obserwacji: 2026-05-23
- Użytkownik: zwykły zalogowany klient

## Warunki wstępne

1. Istnieje użytkownik typu klient.
2. Użytkownik ma poprawny bearer token.

## Kroki do odtworzenia

### Chat system prompt

1. Wyślij autoryzowany request `PUT` na `/api/v1/users/chat-system-prompt`.
2. Użyj body z polem dla drugiego endpointu:

```json
{
  "toolSystemPrompt": "wrong field"
}
```

3. Sprawdź odpowiedź.
4. Wyślij autoryzowany request `GET` na `/api/v1/users/chat-system-prompt`.

### Tool system prompt

1. Wyślij autoryzowany request `PUT` na `/api/v1/users/tool-system-prompt`.
2. Użyj body z polem dla drugiego endpointu:

```json
{
  "chatSystemPrompt": "wrong field"
}
```

3. Sprawdź odpowiedź.
4. Wyślij autoryzowany request `GET` na `/api/v1/users/tool-system-prompt`.

## Aktualny wynik

API zwraca `200 OK`.

Dla endpointu chat prompt odpowiedź ma postać:

```json
{
  "chatSystemPrompt": null
}
```

Dla endpointu tool prompt odpowiedź ma postać:

```json
{
  "toolSystemPrompt": null
}
```

Kolejne requesty `GET` potwierdzają, że `null` został zapisany.

## Oczekiwany wynik

API powinno odrzucić payload, który nie zawiera wymaganego pola dla danego endpointu.

Rekomendowane zachowanie:

- zwrócić `400 Bad Request`,
- nie zmieniać zapisanego prompta,
- zwrócić komunikat walidacyjny wskazujący brakujące pole.

Przykład dla chat prompt:

```json
{
  "chatSystemPrompt": "Chat system prompt is required"
}
```

Przykład dla tool prompt:

```json
{
  "toolSystemPrompt": "Tool system prompt is required"
}
```

## Wpływ

Klient API może przypadkowo wyczyścić konfigurację prompta przez wysłanie poprawnego składniowo JSON-a z błędną nazwą pola. Problem jest trudny do zauważenia, bo request kończy się sukcesem.

## Dodatkowa obserwacja

Oba endpointy zwracają `400 Bad Request` dla prompta dłuższego niż 5000 znaków, ale OpenAPI nie dokumentuje `400` dla tych operacji `PUT`. Kontrakt OpenAPI powinien zostać zaktualizowany, jeśli walidacja jest zamierzona.

## Sugestia naprawy

Dodać walidację wymagalności pola:

- `chatSystemPrompt` dla `/api/v1/users/chat-system-prompt`,
- `toolSystemPrompt` dla `/api/v1/users/tool-system-prompt`.

Zaktualizować OpenAPI dla obu operacji `PUT`, dodając odpowiedź `400 Bad Request`.
