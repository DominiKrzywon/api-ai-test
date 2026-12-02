# L18 — discovery TOTP i MFA

29 listopada 2026. Źródła repozytorium to lokalny backend `d6d8ac7`, w szczególności `UserMfaController`, DTO w `dto/mfa` i `MfaLifecycleControllerTest`, oraz migawka `api-docs.json`. Migawka nie zawiera sześciu operacji MFA. Poniższe oczekiwania opisują lokalny kod i jego istniejące testy Java.

| Operacja względem /api/v1/users | Przypadek pozytywny opisany w kodzie | Warianty do weryfikacji |
| --- | --- | --- |
| GET /2fa/status | 200, `enabled` i `unusedRecoveryCodes`. Sprawdzić przed konfiguracją i po potwierdzeniu, wymianie i wyłączeniu. | 401 bez Bearera. |
| POST /2fa/setup | 200, `secret`, `otpAuthUri`, `qrCodeDataUri`, `expiresAt`. Stan oczekujący na potwierdzenie. | 401 bez Bearera, 409 gdy MFA jest już włączone. |
| POST /2fa/confirm | 200, poprawny `code` włącza MFA i zwraca osiem unikalnych kodów odzyskiwania. | 400 walidacja, 401 brak Bearera lub odrzucony kod, 409 brak konfiguracji, 410 po wygaśnięciu. |
| POST /signin/2fa | 200, `challengeToken` i `code` kończą logowanie i zwracają tokeny. Osobne pozytywne scenariusze dla TOTP i kodu odzyskiwania. | 400 niekompletne dane, 401 odrzucony lub wygasły challenge albo odrzucony drugi czynnik. |
| POST /2fa/recovery-codes | 200, `password` i świeży TOTP w polu `code`. Nowy zestaw zastępuje poprzedni. | 400 walidacja, 401 brak Bearera lub niepoprawne dane, 409 przy wyłączonym MFA. |
| POST /2fa/disable | 200, `password` i TOTP lub kod odzyskiwania. Status zmienia się na wyłączony, a kolejne logowanie hasłem wydaje token. | 400 walidacja, 401 brak Bearera lub niepoprawne dane, 409 przy wyłączonym MFA. Zweryfikować również unieważnienie refresh tokena. |

`POST /signin` stanowi warunek scenariusza. Kod backendu przewiduje 200 z `mfaRequired`, `challengeToken` i `challengeExpiresAt` dla konta z włączonym MFA. Token sesji i refresh token pojawiają się po ukończeniu drugiego kroku.

## Plan weryfikacji

1. Zestawić aktualne OpenAPI stagingu z lokalnym kontrolerem i sprawdzić dostępność MFA na kursowym `awesome.byst.re`.
2. Uruchomić PoC na jednorazowym koncie klienta. Przepływ przechodzi przez wszystkie sześć operacji i usuwa konto w cleanupie, jeśli uzyskał token. Sprawdzić wyniki i odnotować statusy, pola dynamiczne i rozbieżności bez zapisywania sekretów, kodów i tokenów.
3. Wykonać eksplorację cURL dla głównych przypadków negatywnych z tabeli. Wygaśnięcie i limity weryfikować na izolowanym backendzie. Przy wygaśnięciu wykorzystać kontrolowany zegar w istniejących testach Java. Porównać wyniki z opisem w OpenAPI.
4. Po potwierdzeniu kontraktu dodać osobne specy Playwright dla operacji i jeden scenariusz przekrojowy. Użyć świeżych kont i inicjalizacji klientów w `beforeEach`. Uruchomić najpierw testy MFA, potem pełny zestaw. Zaktualizować pokrycie względem zweryfikowanej migawki Swaggera.

## Generator kodu

API udostępnia sekret przy konfiguracji, więc klient testowy może pełnić rolę authenticatora bez telefonu. Lokalny backend opisuje SHA-1, 6 cyfr i okres 30 sekund. Kod pozostaje stringiem, aby zachować początkowe zero. Po zaakceptowaniu TOTP czekamy na kolejny przed operacją, która potrzebuje świeżego kodu. W E2E należy utrzymać synchronizację zegarów i izolować konta między workerami.

| Opcja | Zastosowanie |
| --- | --- |
| [otplib v13](https://otplib.yeojz.dev/api/otplib/functional/functions/generate.html) | Preferowana do regresji. TypeScript i gotowe generowanie TOTP z sekretu Base32. |
| `node:crypto` | PoC bez instalacji paczek. Własna obsługa Base32 i obliczanie kodu sprawdzone na publicznych wektorach [RFC 6238](https://www.rfc-editor.org/rfc/rfc6238.html#appendix-B). |

## Wyniki z 29 listopada 2026

- `node l18/mfa-poc.mjs` przeszedł dwa oficjalne wektory RFC 6238 (w tym wynik z zerem na początku) i sprawdzenie wariantu sześciocyfrowego.
- `node l18/mfa-poc.mjs http://127.0.0.1:4001` zatrzymał się na `POST /signup` z `ECONNREFUSED`. Port 4001 pochodzi z profilu `local`. Java w PATH ma wersję 22, a backend i jego skompilowane klasy wymagają Java 25. Docker Engine był niedostępny.
- cURL do dokumentacji stagingu i środowiska kursowego zwrócił kod HTTP `000` z odmową połączenia z proxy `127.0.0.1:9`. Żadna odpowiedź HTTP MFA nie została zaobserwowana. Jest to blokada środowiska. Statusy z tabeli pozostają oczekiwaniami ze źródeł.
- PoC HTTP obsługuje adres `http://127.0.0.1:4001` lub `https://aitesters.byst.re` jako argument. Uruchomienie bez argumentu ogranicza się do kontroli generatora. Skrypt nie drukuje danych uwierzytelniających ani odpowiedzi z sekretami.

## Regresja Playwright

Dodano jeden scenariusz przekrojowy w `tests/admin/users/mfa-lifecycle.spec.ts`. Wykorzystuje sprawdzony generator z PoC oraz transport Playwright. `npm test -- --list` wykrywa 136 scenariuszy w 66 plikach. Uruchomienie samego MFA kończy się `spawn EPERM` przed startem workera, a ponowny cURL do Swaggera stagingu nadal kończy się odmową połączenia z proxy. Pełny przebieg oczekuje na pomyślny wynik scenariusza MFA. Przypadki negatywne i osobne specy pozostają w planie.

## Weryfikacja na stagingu

- `npm run test:mfa` przeszedł w pojedynczym procesie z klientem HTTP Playwrighta. Wszystkie sześć operacji MFA zwróciło 200, ponowne logowanie po wyłączeniu MFA zwróciło 200, a usunięcie konta zwróciło 204.
- OpenAPI stagingu pobrane przez Node zwróciło 200 i zawierało sześć operacji MFA. cURL w tej sesji nadal zatrzymywał się na proxy.

2 grudnia 2026. Dodano deklarację typów modułu `mfa-playwright.mjs` i sprawdzenie konfiguracji `baseURL` w specu. `npm test -- tests/admin/users/mfa-lifecycle.spec.ts` ponownie zwrócił `spawn EPERM` w sandboxie. Po uruchomieniu poza sandboxem scenariusz przeszedł na `https://aitesters.byst.re` (1/1), a usunięcie konta testowego zwróciło 204.
- Minimalny test Node potwierdził `EPERM` przy uruchamianiu procesu z potokiem lub IPC zarówno na Node 24.19.0, jak i 24.15.0. Proces z dziedziczonym standardowym wyjściem wystartował poprawnie. Pojedynczy spec i pełne `npm test` zakończyły się przed startem workerów.
- Jedna pośrednia próba zarejestrowała konto przed błędem w kodzie obsługi sprzątania. Błąd poprawiono. Identyfikator konta nie został zapisany, więc usunięcia tego konta nie potwierdzono.
