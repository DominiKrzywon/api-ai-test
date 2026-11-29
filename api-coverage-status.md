# Pokrycie i status testów API

Stan na 29 listopada 2026 · baza kodu `f0bfd6b`

## Pokrycie względem Swaggera

**36 z 42 operacji (85,7%)** z migawki Swaggera w [api-docs.json](api-docs.json) ma co najmniej jeden dedykowany test. **6 operacji** pozostaje bez takiego testu. Każdą parę metoda HTTP + ścieżka liczymy raz w obu projektach łącznie. Swagger online na `awesome.byst.re` i `aitesters.byst.re` potwierdza cztery operacje Inventory, których nie zawiera lokalna migawka. Playwright pokrywa **4 z 4 operacji Inventory**.

## Status weryfikacji

| Sprawdzenie | Wynik |
| --- | --- |
| Aktualne `npm test -- --list` | 147 scenariuszy w 70 plikach. Projekt `api` ma 85 scenariuszy, projekt `admin` ma 62. |
| Aktualne `npm test` | Przebieg zablokowany przez `spawn EPERM` przy uruchamianiu workerów. |
| Inventory na stagingu | 11/11 na `aitesters.byst.re` z tymczasowym adapterem worker threads. |
| Pełna regresja po dodaniu Inventory | 147/147 w 4,4 minuty z tymczasowym adapterem worker threads. |
| Kontrola `npm test -- tests/support/sse.spec.ts` | Ten sam błąd przed wykonaniem 9 lokalnych testów parsera. |

Projekt `api` domyślnie wskazuje na `https://awesome.byst.re`, a `admin` na `https://aitesters.byst.re`. Na stagingu projekt `admin` uruchamia scenariusze klientów i administratorów z użyciem odpowiednich tokenów. Scenariusze checkoutu i recenzji korzystają z jednorazowych danych testowych.

## Pokrycie według obszaru

| Obszar | Scenariusze | Operacje HTTP | Zakres |
| --- | ---: | ---: | --- |
| Katalog i recenzje | 23 | 16 | Odczyt i wyszukiwanie produktów, CRUD, CSV oraz cykl recenzji od zgłoszenia do moderacji. |
| Koszyk | 24 | 12 | Pozycje, czyszczenie koszyka, podgląd VAT, kupony, karty podarunkowe i punkty. |
| Zamówienia | 21 | 7 | Finalizacja, historia, anulowanie, zmiana statusu oraz wygaśnięcie rezerwacji i zwrot zapasu. |
| Inventory | 11 | 4 | Lista i filtry, dostęp do danych, granice zapasu, korekty, historia, wycofanie checkoutu, anulowanie i zakup ostatniej sztuki przez dwóch klientów. |
| Konta i logowanie | 40 | 13 | Rejestracja, sesja, profile, prompty i administracja kontami. |
| Ollama | 11 | 4 | Generowanie i czat strumieniowy oraz wywołania narzędzi. |
| Pozostałe kontrole API | 7 | 5 | QR, monitoring ruchu, OpenAPI i Swagger UI. |
| Parser strumienia SSE | 9 | — | Testy lokalne parsera odpowiedzi strumieniowych. |
| MFA na stagingu | 1 | 6 | Cykl konfiguracji, logowania, wymiany kodów i wyłączenia MFA. |
| **Razem** | **147** | **67** | |

Operacja oznacza unikalną parę metoda HTTP i ścieżka w testach danej operacji. Licznik nie obejmuje wywołań używanych wyłącznie przez fixture. Spośród 67 pokrytych operacji 31 pochodzi spoza lokalnej migawki, w tym cztery operacje Inventory i dwa adresy dokumentacji.

### Zwrot zapasu po anulowaniu

Testy jednostkowe backendu (`InventoryServiceTest`) sprawdzają walidację korekt, idempotencję i zapis ruchów. Testy integracyjne (`InventoryConcurrencyIT`) sprawdzają w PostgreSQL liczbę zamówień, pozycji koszyka i ruchów przy współbieżnym zakupie oraz wycofaniu checkoutu. Playwright sprawdza te przepływy na publicznym kontrakcie HTTP, w tym odpowiedzi `201` i `409` oraz końcowy zapas. Po nieudanym checkoutcie weryfikuje też koszyk i brak zamówienia. W scenariuszach anulowania sprawdza pojedynczy wpis zwrotny w historii i czeka na zapas za pomocą `expect.poll`, tak jak test wygaśnięcia rezerwacji.

29 listopada 2026 na `aitesters.byst.re` pierwsze dwa testy anulowania zwróciły `200` i `CANCELLED`, ale bezpośredni odczyt zapasu pokazał 3 zamiast oczekiwanych docelowo 5 sztuk. Niezależna próba na trzech jednorazowych produktach potwierdziła to dla anulowania przez klienta, zmiany statusu przez admina i kontrolnego wygaśnięcia rezerwacji. Po kolejnym odczycie zapas wynosił 5, a historia zawierała pojedynczy `ORDER_RESTORED`. Ponowne anulowanie przez klienta i admina zwracało `400`. Dane testowe usunięto z odpowiedzią `204`. Pierwszy błąd zaklasyfikowano jako zbyt wczesną asercję. Testy sprawdzają teraz pojawienie się docelowego stanu w ciągu 10 sekund oraz brak drugiego ruchu zwrotnego.

## Luki wobec migawki OpenAPI

| Operacja | Co trzeba zweryfikować |
| --- | --- |
| `POST /api/v1/users/password/forgot`, `POST /api/v1/users/password/reset` | Dostęp do testowej skrzynki lub tokenu i pełny przepływ odzyskania dostępu. |
| `GET /api/v1/users/me/email-events` | Obserwacja zdarzenia asynchronicznego w kontrolowanym oknie czasu. |
| `GET /api/v1/traffic/logs/{correlationId}` | Powiązanie kontrolowanego żądania z wpisem w logach. |
| `POST /api/v1/email` | Izolowany odbiorca i możliwość sprawdzenia skutku wysłania. |
| `DELETE /api/v1/users/{username}/right-to-be-forgotten` | Weryfikacja skutków operacji na jednorazowym koncie. |

Administracja kuponami i kartami podarunkowymi jest wykorzystywana przez fixture. Zestawienie koszyka obejmuje zastosowanie i usuwanie tych korzyści przez klienta.

## Ustalenia i zgłoszenia

| Status | Ustalenie | Dowód i wpływ |
| --- | --- | --- |
| Potwierdzony problem runnera | Playwright na Windows z Node.js 24.19.0 zgłasza `spawn EPERM`. | Oczekiwano uruchomienia testów. Pełny przebieg i kontrola na lokalnym parserze SSE zatrzymały się przy tworzeniu workera, odpowiednio 1/1 próby. Aktualnego wyniku regresji nie da się potwierdzić na tym runnerze. |
| Historyczne · sporadyczne | Dwa scenariusze katalogu przerwały się w konfiguracji fixture recenzji przy równoległych przebiegach. | Oba przeszły po izolowanym ponowieniu. Przyczyna pozostaje nieustalona. |
| Historyczne · do potwierdzenia | Mock Ollama przy nieznanym modelu zwracał `200` zamiast udokumentowanego `404`. | Dotyczyło generowania i czatu. Scenariusz braku modelu pozostaje bez asercji regresyjnej. |
| Historyczne · do potwierdzenia | Zapis promptu z błędnym polem zwracał `200` i zapisywał `null`. | Dotyczyło promptów czatu i narzędzi. Aktualny kontrakt tego przypadku wymaga potwierdzenia. |
| Udokumentowane zachowanie | Odczyt brakującego zamówienia zwraca `404` z ważnym tokenem klienta oraz `401` bez uwierzytelnienia. | Poprzednia weryfikacja na obu środowiskach. Oba warianty mają scenariusze regresyjne na stagingu. |

## Macierz operacji HTTP

| Operacja | Dedykowane specy |
| --- | --- |
| `POST /api/v1/admin/orders/{id}/expire-reservation` | [admin · expire-reservation.post.spec.ts](tests/admin/orders/expire-reservation.post.spec.ts) |
| `GET /api/v1/admin/products/export` | [admin · export.get.spec.ts](tests/admin/products/export.get.spec.ts) |
| `POST /api/v1/admin/products/import` | [admin · import.post.spec.ts](tests/admin/products/import.post.spec.ts) |
| `GET /api/v1/admin/reviews` | [admin · admin-reviews.get.spec.ts](tests/admin/products/admin-reviews.get.spec.ts) |
| `PUT /api/v1/admin/reviews/{id}/moderation` | [admin · review-moderation.put.spec.ts](tests/admin/products/review-moderation.put.spec.ts) |
| `DELETE /api/v1/cart` | [api · cart.delete.spec.ts](tests/api/cart/cart.delete.spec.ts) |
| `GET /api/v1/cart` | [api · cart.get.spec.ts](tests/api/cart/cart.get.spec.ts) |
| `DELETE /api/v1/cart/coupon` | [admin · coupon.delete.spec.ts](tests/admin/cart/coupon.delete.spec.ts)<br>[api · coupon.delete.spec.ts](tests/api/cart/coupon.delete.spec.ts) |
| `PUT /api/v1/cart/coupon` | [admin · coupon.put.spec.ts](tests/admin/cart/coupon.put.spec.ts)<br>[api · coupon.put.spec.ts](tests/api/cart/coupon.put.spec.ts) |
| `DELETE /api/v1/cart/gift-card` | [admin · gift-card.delete.spec.ts](tests/admin/cart/gift-card.delete.spec.ts)<br>[api · gift-card.delete.spec.ts](tests/api/cart/gift-card.delete.spec.ts) |
| `PUT /api/v1/cart/gift-card` | [admin · gift-card.put.spec.ts](tests/admin/cart/gift-card.put.spec.ts)<br>[api · gift-card.put.spec.ts](tests/api/cart/gift-card.put.spec.ts) |
| `POST /api/v1/cart/items` | [api · items.post.spec.ts](tests/api/cart/items.post.spec.ts) |
| `DELETE /api/v1/cart/items/{productId}` | [api · item.delete.spec.ts](tests/api/cart/item.delete.spec.ts) |
| `PUT /api/v1/cart/items/{productId}` | [api · item.put.spec.ts](tests/api/cart/item.put.spec.ts) |
| `DELETE /api/v1/cart/loyalty-points` | [admin · loyalty-points.delete.spec.ts](tests/admin/cart/loyalty-points.delete.spec.ts)<br>[api · loyalty-points.delete.spec.ts](tests/api/cart/loyalty-points.delete.spec.ts) |
| `PUT /api/v1/cart/loyalty-points` | [admin · loyalty-points.put.spec.ts](tests/admin/cart/loyalty-points.put.spec.ts)<br>[api · loyalty-points.put.spec.ts](tests/api/cart/loyalty-points.put.spec.ts) |
| `GET /api/v1/cart/tax-preview` | [api · tax-preview.get.spec.ts](tests/api/cart/tax-preview.get.spec.ts) |
| `POST /api/v1/ollama/chat` | [api · chat.post.spec.ts](tests/api/ollama/chat.post.spec.ts) |
| `POST /api/v1/ollama/chat/tools` | [api · chat-tools.post.spec.ts](tests/api/ollama/chat-tools.post.spec.ts) |
| `GET /api/v1/ollama/chat/tools/definitions` | [api · chat-tools-definitions.get.spec.ts](tests/api/ollama/chat-tools-definitions.get.spec.ts) |
| `POST /api/v1/ollama/generate` | [api · generate.post.spec.ts](tests/api/ollama/generate.post.spec.ts) |
| `GET /api/v1/orders` | [admin · orders.get.spec.ts](tests/admin/orders/orders.get.spec.ts) |
| `POST /api/v1/orders` | [admin · orders.post.spec.ts](tests/admin/orders/orders.post.spec.ts) |
| `GET /api/v1/orders/{id}` | [admin · id.get.spec.ts](tests/admin/orders/id.get.spec.ts) |
| `POST /api/v1/orders/{id}/cancel` | [admin · cancel.post.spec.ts](tests/admin/orders/cancel.post.spec.ts) |
| `PUT /api/v1/orders/{id}/status` | [admin · status.put.spec.ts](tests/admin/orders/status.put.spec.ts) |
| `GET /api/v1/orders/admin` | [admin · admin.get.spec.ts](tests/admin/orders/admin.get.spec.ts) |
| `GET /api/v1/products` | [api · products.get.spec.ts](tests/api/products/products.get.spec.ts) |
| `POST /api/v1/products` | [admin · products.post.spec.ts](tests/admin/products/products.post.spec.ts) |
| `DELETE /api/v1/products/{id}` | [admin · id.delete.spec.ts](tests/admin/products/id.delete.spec.ts) |
| `GET /api/v1/products/{id}` | [api · id.get.spec.ts](tests/api/products/id.get.spec.ts) |
| `PUT /api/v1/products/{id}` | [admin · id.put.spec.ts](tests/admin/products/id.put.spec.ts) |
| `GET /api/v1/products/{productId}/reviews` | [admin · reviews.get.spec.ts](tests/admin/products/reviews.get.spec.ts) |
| `POST /api/v1/products/{productId}/reviews` | [admin · reviews.post.spec.ts](tests/admin/products/reviews.post.spec.ts) |
| `DELETE /api/v1/products/{productId}/reviews/mine` | [admin · my-review.delete.spec.ts](tests/admin/products/my-review.delete.spec.ts) |
| `GET /api/v1/products/{productId}/reviews/mine` | [admin · my-review.get.spec.ts](tests/admin/products/my-review.get.spec.ts) |
| `PUT /api/v1/products/{productId}/reviews/mine` | [admin · my-review.put.spec.ts](tests/admin/products/my-review.put.spec.ts) |
| `GET /api/v1/products/{productId}/reviews/summary` | [admin · review-summary.get.spec.ts](tests/admin/products/review-summary.get.spec.ts) |
| `GET /api/v1/products/search` | [api · search.get.spec.ts](tests/api/products/search.get.spec.ts) |
| `POST /api/v1/qr/create` | [api · create.post.spec.ts](tests/api/qr/create.post.spec.ts) |
| `GET /api/v1/traffic/info` | [api · info.spec.ts](tests/api/traffic/info.spec.ts) |
| `GET /api/v1/traffic/logs` | [api · logs.spec.ts](tests/api/traffic/logs.spec.ts) |
| `GET /api/v1/users` | [api · users.get.spec.ts](tests/api/users/users.get.spec.ts) |
| `DELETE /api/v1/users/{username}` | [admin · username.delete.spec.ts](tests/admin/users/username.delete.spec.ts) |
| `GET /api/v1/users/{username}` | [api · username.get.spec.ts](tests/api/users/username.get.spec.ts) |
| `PUT /api/v1/users/{username}` | [admin · username.put.spec.ts](tests/admin/users/username.put.spec.ts)<br>[api · username.put.spec.ts](tests/api/users/username.put.spec.ts) |
| `GET /api/v1/users/chat-system-prompt` | [api · chat-system-prompt.get.spec.ts](tests/api/users/chat-system-prompt.get.spec.ts) |
| `PUT /api/v1/users/chat-system-prompt` | [api · chat-system-prompt.put.spec.ts](tests/api/users/chat-system-prompt.put.spec.ts) |
| `POST /api/v1/users/logout` | [api · logout.spec.ts](tests/api/users/logout.spec.ts) |
| `GET /api/v1/users/me` | [api · me.spec.ts](tests/api/users/me.spec.ts) |
| `POST /api/v1/users/refresh` | [api · refresh.spec.ts](tests/api/users/refresh.spec.ts) |
| `POST /api/v1/users/signin` | [api · signin.spec.ts](tests/api/users/signin.spec.ts) |
| `POST /api/v1/users/signup` | [api · signup.spec.ts](tests/api/users/signup.spec.ts) |
| `GET /api/v1/users/tool-system-prompt` | [api · tool-system-prompt.get.spec.ts](tests/api/users/tool-system-prompt.get.spec.ts) |
| `PUT /api/v1/users/tool-system-prompt` | [api · tool-system-prompt.put.spec.ts](tests/api/users/tool-system-prompt.put.spec.ts) |
| `GET /swagger-ui/index.html` | [api · swagger-ui.spec.ts](tests/api/openapi/swagger-ui.spec.ts) |
| `GET /v3/api-docs` | [api · api-docs.spec.ts](tests/api/openapi/api-docs.spec.ts) |

Po zmianie testów zaktualizuj macierz, zweryfikuj liczby i zapisz wynik przebiegu. Po wykryciu nieoczekiwanego wyniku zapisz oczekiwanie, obserwację, wynik próby odtworzenia i wpływ. Utrzymuj [wersję dla stakeholderów](api-coverage-summary.html) w zgodzie z tym raportem.

## L18 — discovery MFA

OpenAPI stagingu zwróciło 200 i potwierdziło sześć operacji MFA spoza migawki `api-docs.json`. `npm run test:mfa` przeszedł cały cykl z klientem HTTP Playwrighta. Wszystkie operacje MFA zwróciły 200, a usunięcie konta zwróciło 204. Zarówno uruchomienie pojedynczego speca, jak i pełne `npm test` zatrzymały się na `spawn EPERM` przy tworzeniu workera.
