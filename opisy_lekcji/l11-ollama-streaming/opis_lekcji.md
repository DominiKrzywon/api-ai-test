# Lekcja 12: Testowanie endpointów streamingowych Ollama

## Cel lekcji

Celem lekcji jest pokazanie, jak testować endpointy API, które nie zwracają jednej odpowiedzi JSON, tylko strumień zdarzeń.

W projekcie tym przykładem są endpointy Ollama:

- `POST /api/v1/ollama/generate`,
- `POST /api/v1/ollama/chat`,
- `POST /api/v1/ollama/chat/tools`,
- `GET /api/v1/ollama/chat/tools/definitions`.

Najważniejsze w tej lekcji jest przejście od zwykłych testów odpowiedzi HTTP do testów, które potrafią zebrać i zinterpretować `text/event-stream`.

## Materiały z lekcji

- [implementation-plan.md](implementation-plan.md)
- [codex-podsumowanie-sesji.md](codex-podsumowanie-sesji.md)
- [ZADANIE.md](ZADANIE.md)
- [api-test-plan.md](../../l12/api-test-plan.md)

## Co było punktem startowym?

Punktem startowym był folder `l11` z istniejącą automatyzacją API i planem testów. Finalny stan lekcji został wypromowany do folderu `l12`.

Projekt miał już:

- fixture `authenticatedUser`,
- klientów HTTP dla kilku obszarów API,
- testy auth, users, products, cart, QR, traffic i OpenAPI,
- repozytoryjny skill `api-testing-skill`,
- plan `l11/api-test-plan.md`, w którym Ollama streaming był jeszcze oznaczony jako praca do zrobienia.

W backendzie dostępne były endpointy Ollama, które zwracają `text/event-stream`. Po stronie mocka Ollama scenariusze są kontrolowane i deterministyczne, więc można używać ich jako stabilnych danych testowych.

## Pattern / główna idea z lekcji

Główna idea brzmi:

```text
test strumienia najpierw sprawdza kontrakt HTTP, a potem składa znaczenie z kolejnych zdarzeń
```

Dla zwykłego endpointu test często wygląda tak:

```text
request -> status -> JSON body -> asercje
```

Dla endpointu streamingowego trzeba dodać jeden etap:

```text
request -> status + text/event-stream -> parser SSE -> lista eventów -> asercje biznesowe
```

W tej lekcji parser SSE robi tylko to, czego potrzebuje projekt:

- dzieli odpowiedź po pustych liniach,
- zbiera linie zaczynające się od `data:`,
- skleja payload JSON,
- parsuje każdy event do obiektu TypeScript.

Dzięki temu testy nie sprawdzają surowego tekstu strumienia linijka po linijce. Zamiast tego sprawdzają zachowanie:

- czy stream ma wiele eventów,
- czy pojawia się końcowy `done=true`,
- czy tokeny składają się w oczekiwaną odpowiedź,
- czy tool call ma właściwą funkcję i argumenty,
- czy backendowy wynik toola jest poprawnie wstrzyknięty do rozmowy.

## Co zmienia się w projekcie?

W finalnym checkpointcie `l12` dodano typy i klienta HTTP dla endpointów Ollama:

- `l12/types/ollama.ts`,
- `l12/httpclients/ollama-client.ts`.

Dodano helpery testowe:

- `l12/support/sse.ts` do parsowania `text/event-stream`,
- `l12/support/ollama-test-data.ts` z kontrolowanymi promptami, odpowiedziami i definicją toola,
- `expectEventStreamResponse` w `l12/support/assertions/http.ts`.

Dodano testy:

- `l12/tests/api/ollama/chat-tools-definitions.get.spec.ts`,
- `l12/tests/api/ollama/generate.post.spec.ts`,
- `l12/tests/api/ollama/chat.post.spec.ts`,
- `l12/tests/api/ollama/chat-tools.post.spec.ts`.

Zakres pokrycia obejmuje:

- `200` dla strumieni i definicji tooli,
- `400` dla głównych walidacji,
- `401` dla braku JWT,
- świadome pominięcie `404` dla brakującego modelu, bo kontrolowany mock zwraca tu `200`, mimo że OpenAPI dokumentuje `404`.

## Dlaczego to jest ważne?

Streaming często pojawia się przy funkcjach AI, bo użytkownik nie chce czekać na całą odpowiedź modelu. Frontend może wyświetlać tokeny stopniowo, a backend utrzymuje połączenie i dosyła kolejne fragmenty.

To zmienia sposób testowania:

- odpowiedź nie jest pojedynczym JSON-em,
- ciało odpowiedzi trzeba zebrać jako tekst lub bufor,
- `content-type` jest częścią kontraktu,
- dynamiczne pola, takie jak timestampy i identyfikatory tool calli, wymagają asercji strukturalnych,
- stabilne scenariusze mocka pozwalają asertywnie sprawdzić finalną treść.

Ważnym elementem tej lekcji był też review testów. Pierwsza wersja działała, ale zawierała zbyt dużo szczegółowych asercji bezpośrednio w testach. Po korektach asercje zostały przeniesione do helperów o nazwach biznesowych, na przykład:

- `expectToolChatStreamForBeautyProducts`,
- `expectListProductsToolCall`,
- `expectListProductsToolResult`,
- `expectSupportedCatalogToolDefinitions`.

Dzięki temu test mówi, co jest sprawdzane, a detale techniczne są schowane niżej.

## Źródła

- [MDN, Using server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events)
- [Playwright, API testing](https://playwright.dev/docs/api-testing)
- [Ollama, API documentation](https://github.com/ollama/ollama/blob/main/docs/api.md)
