# Zadanie: przetestuj endpoint streamingowy

## Wymagania

Wybierz endpoint API, który zwraca strumień danych zamiast pojedynczej odpowiedzi JSON.

W projekcie możesz użyć jednego z endpointów:

- `POST /api/v1/ollama/generate`,
- `POST /api/v1/ollama/chat`,
- `POST /api/v1/ollama/chat/tools`.

Przygotuj testy API, które:

- wykonują eksplorację live API przed implementacją,
- zapisują obserwacje w planie testów,
- sprawdzają status i `content-type`,
- parsują stream do listy eventów,
- asertywnie sprawdzają zachowanie biznesowe,
- pokrywają przypadki `200`, `400` i `401`.

## Sugerowana struktura

Dodaj lub wykorzystaj:

- typy DTO w `types`,
- klienta HTTP w `httpclients`,
- parser streamu w `support`,
- stałe dane testowe w `support`,
- osobny spec dla każdego endpointu.

Przykładowe pliki:

```text
types/ollama.ts
httpclients/ollama-client.ts
support/sse.ts
support/ollama-test-data.ts
tests/api/ollama/generate.post.spec.ts
```

## Kryteria akceptacji

- Test nie porównuje całego surowego streamu jako tekstu.
- Stream jest parsowany do eventów.
- Test sprawdza, że odpowiedź ma `text/event-stream`.
- Test sprawdza terminalny event, na przykład `done=true`.
- Dynamiczne pola, takie jak timestamp lub `toolcall-*`, są sprawdzane strukturalnie.
- Długie asercje są ukryte za helperami o nazwach biznesowych.
- Nowe testy są uruchomione przed pełnym suite'em.
- Po nowych testach uruchomiony jest pełny suite lekcji.

## Opcjonalne rozszerzenie

Dodaj test dla endpointu tool calling.

Sprawdź, czy stream zawiera:

- tool call,
- wynik backendowego toola,
- finalną odpowiedź asystenta.

Nie blokuj testu na dynamicznym identyfikatorze tool calla. Sprawdź tylko jego format i stabilne pola funkcji.
