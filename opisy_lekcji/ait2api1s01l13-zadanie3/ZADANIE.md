# Zadanie: testy Mocka LLM

Przygotuj testy API w Playwright dla endpointów Mocka LLM. Celem zadania jest sprawdzenie kontraktu backendu dla odpowiedzi streamingowych, a nie ocenianie jakości odpowiedzi modelu językowego.

Zanim poprosisz agenta AI o implementację, poproś go o przeczytanie aktualnego planu testów API, sprawdzenie istniejących fixture'ów i krótką propozycję tego, jak będzie parsował odpowiedzi `text/event-stream`.

## Endpointy do pokrycia

Użyj poniższych operacji:

```text
GET /api/v1/ollama/chat/tools/definitions
POST /api/v1/ollama/generate
POST /api/v1/ollama/chat
POST /api/v1/ollama/chat/tools
```

Krótki opis endpointów:

- `GET /api/v1/ollama/chat/tools/definitions` zwraca definicje narzędzi dostępnych dla tool callingu, między innymi `get_product_snapshot` i `list_products`.
- `POST /api/v1/ollama/generate` przyjmuje pojedynczy prompt i zwraca odpowiedź jako strumień zdarzeń.
- `POST /api/v1/ollama/chat` przyjmuje historię wiadomości i zwraca strumieniowaną odpowiedź asystenta.
- `POST /api/v1/ollama/chat/tools` przyjmuje wiadomości oraz definicje narzędzi, a następnie może zwrócić tool call, wynik narzędzia i finalną odpowiedź asystenta.

Wszystkie endpointy z tej grupy wymagają autoryzacji JWT, więc testy powinny korzystać z istniejącego fixture zalogowanego użytkownika.

## Jak pracować z agentem AI

W tym zadaniu najpierw poprowadź agenta przez rozpoznanie kontraktu:

1. Poproś o przeczytanie aktualnego `api-test-plan.md` oraz istniejących helperów HTTP.
2. Poproś o sprawdzenie OpenAPI i, jeśli to możliwe, krótką eksplorację live API przez `curl` z nagłówkiem `Accept: text/event-stream`.
3. Poproś o plan helpera do parsowania SSE: jak zbierze zdarzenia `data:`, jak sparsuje JSON i jak znajdzie końcowe `done=true`.
4. Poproś o plan implementacji plików testowych i danych testowych.
5. Po implementacji poproś o review diffu, żeby sprawdzić stabilność asercji.
6. Na końcu poproś o uruchomienie nowych testów, pełnego suite'u API i aktualizację planu testów.

## Kryteria akceptacji

- `GET /api/v1/ollama/chat/tools/definitions` ma test odpowiedzi `200` oraz test braku autoryzacji `401`.
- `POST /api/v1/ollama/generate` ma test poprawnego streamu, walidacji błędnego body `400` oraz braku autoryzacji `401`.
- `POST /api/v1/ollama/chat` ma test poprawnego streamu, walidacji pustej listy wiadomości `400` oraz braku autoryzacji `401`.
- `POST /api/v1/ollama/chat/tools` ma test poprawnego przepływu tool callingu, walidacji brakujących narzędzi `400` oraz braku autoryzacji `401`.
- Testy sprawdzają `text/event-stream` dla endpointów streamingowych.
- Testy potrafią zebrać wiele zdarzeń SSE i znaleźć końcowe zdarzenie `done=true`, jeżeli jest stabilne w aktywnym mocku.
- Asercje sprawdzają stabilny kontrakt: statusy, content type, strukturę zdarzeń, deterministyczną treść mocka, nazwę toola i argumenty tool calla.
- Testy nie zakładają dokładnej liczby chunków, dynamicznych identyfikatorów tool calli ani timingów streamu.
- Przypadek brakującego modelu jest dodany tylko wtedy, gdy aktualne środowisko rzeczywiście zwraca stabilny błąd, a nie poprawny stream z kontrolowanego mocka.
- Plan testów API jest zaktualizowany po implementacji.
- Nowe testy i pełny suite API zostały uruchomione.
- Review diffu nie wskazuje zmian niezwiązanych z zadaniem.
