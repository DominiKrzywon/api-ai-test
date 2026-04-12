# Lekcja 1: Testy API dla endpointu signin

## Cel lekcji

Celem tej lekcji jest użycie agenta Codex do przygotowania pierwszego zestawu testów API w projekcie Playwright.

Pracujemy na endpointcie logowania:

```text
POST /api/v1/users/signin
```

Lekcja pokazuje pełny przepływ pracy:

- instalację świeżego projektu Playwright w `l1`,
- uruchomienie startowych testów wygenerowanych przez Playwright,
- przygotowanie prompta w ChatGPT,
- wklejenie prompta do Codex,
- eksplorację endpointu przez `curl`,
- usunięcie startowych testów UI,
- wygenerowanie testów API,
- refaktory po krótkim review,
- uruchomienie testów,

## Materiały z lekcji

- [transkrypcja-video.srt](transkrypcja-video.srt)
- [chatgpt-prompt.txt](chatgpt-prompt.txt)
- [codex-podsumowanie-sesji.md](codex-podsumowanie-sesji.md)

## Co było punktem startowym?

Punktem startowym był folder `l1`, w którym najpierw instalujemy świeży projekt Playwright.

W lekcji przechodzimy przez standardowy setup:

- sprawdzenie wersji Node.js,
- instalację zależności,
- uruchomienie komendy inicjalizującej Playwright,
- wybór TypeScript,
- zostawienie testów w folderze `tests`,
- pominięcie GitHub Actions,
- opcjonalną instalację przeglądarek,
- uruchomienie startowych testów komendą `npx playwright test`.

Po takim setupie Playwright tworzy przykładowe testy UI. W tej lekcji traktujemy je jako kod startowy wygenerowany przez narzędzie, a nie jako docelowy zakres projektu. Dlatego później prosimy Codex, żeby usunął te testy i skupił się wyłącznie na testach API.

Po poprzedniej lekcji agent miał już kontekst:

- root `README.md` z opisem projektu,
- `api-docs.json` z dokumentacją API,
- informację o publicznej aplikacji `https://awesome.byst.re`,
- przykład użycia `curl` dla endpointu logowania.

Dzięki temu Codex nie musiał zgadywać endpointu ani struktury requestu. Mógł najpierw przeczytać dokumentację, a potem sprawdzić rzeczywiste zachowanie API.

## Prompt wygenerowany przez ChatGPT

Najpierw został przygotowany prompt po angielsku dla Codex. Prompt powstał w ChatGPT na podstawie polskiego opisu zadania.

W promptcie znalazły się najważniejsze wymagania. To jest ważny element pracy z agentem: prompt nie mówi tylko "napisz testy", ale opisuje sposób pracy, kryteria jakości i oczekiwany wynik.

## Eksploracja przez curl

Codex najpierw sprawdził endpoint ręcznie przez `curl`. To jest istotny etap, bo testy automatyczne nie powinny powstawać wyłącznie na podstawie założeń. Agent powinien najpierw porównać dokumentację z realnym zachowaniem systemu.

Agent potwierdził:

- `200` dla poprawnych danych logowania,
- `400` dla danych niespełniających walidacji długości,
- `422` dla poprawnie zbudowanego requestu z niepoprawnymi danymi logowania,
- JSON jako format odpowiedzi,
- obecność nagłówków związanych z brakiem cache'owania.

Codex zauważył też, że niektóre nieobsługiwane kształty requestu mogą zwracać `401`, ale główne testy oparł na scenariuszach zgodnych z dokumentacją endpointu.

## Implementacja testów

Wygenerowany kod został podzielony na kilka części:

- `httpclients/auth-client.ts` - klient HTTP dla endpointów auth,
- `support/config.ts` - dane konfiguracyjne i dane logowania,
- `support/assertions/http.ts` - wspólne asercje HTTP,
- `types/auth.ts` - typy TypeScript dla requestów i response'ów,
- `tests/api/users/signin.spec.ts` - testy endpointu signin,
- `playwright.config.ts` - konfiguracja Playwright pod testy API.

To jest lepsze niż wrzucenie wszystkiego do jednego pliku, bo projekt ma być rozwijany w kolejnych lekcjach.

## Review i refaktory

Po pierwszej wersji kodu wykonano małe review razem z agentem.

Wprowadzone poprawki:

- `AuthClient` został inicjalizowany w `beforeEach`,
- klient HTTP został przeniesiony do folderu `httpclients`,
- kod pomocniczy został przeniesiony do folderu `support` na poziomie projektu lekcji.

To pokazuje ważną praktykę: z agentem warto pracować iteracyjnie. Pierwszy wynik może być dobry, ale często da się go szybko uporządkować przez krótkie, konkretne uwagi.

## Materiały dodatkowe

- [Playwright, API testing](https://playwright.dev/docs/api-testing)
