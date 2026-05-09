# Lekcja 2: Dotenv i bezpieczniejsze credentiale

![Lekcja 2 — tytuł](images/l2-title.png)

## Cel lekcji

Celem tej lekcji jest usunięcie danych logowania z kodu i zastąpienie ich konfiguracją opartą o zmienne środowiskowe.

W poprzednim inkremencie testy API dla signin działały, ale credentiale nadal były zapisane jako fallback w kodzie. W tej lekcji zmieniamy ten pattern na bezpieczniejszy:

- realne wartości trafiają do lokalnego `.env`,
- repo zawiera tylko `.env.example`,
- testy wymagają zmiennych środowiskowych,
- brakujące zmienne powodują czytelny błąd,
- Playwright ładuje `.env` przez `dotenv`.

## Materiały z lekcji

- [transkrypcja-video.srt](transkrypcja-video.srt)
- [codex-podsumowanie-sesji.md](codex-podsumowanie-sesji.md)

## Co było punktem startowym?

Punktem startowym był stan z poprzedniej lekcji przeniesiony z `l1` do `l2`.

W `l2` mieliśmy już:

- testy API dla `POST /api/v1/users/signin`,
- klienta HTTP,
- typy,
- config,
- wspólne asercje,
- działające testy.

Problem był w `l2/support/config.ts`: dane logowania były nadal obecne w kodzie jako fallback.

```ts
username: process.env.API_LOGIN_USERNAME ?? 'slaweczek',
password: process.env.API_LOGIN_PASSWORD ?? 'slaweczek',
```

To jest dobry moment na kolejną lekcję, bo pokazuje realny problem jakościowy po wygenerowaniu pierwszej wersji testów.

## Pattern 1: konsultacja z agentem

![Najpierw discovery z agentem](images/l2-pair-programming.png)

W tej lekcji nie zaczynamy od polecenia "zaimplementuj".

Najpierw pytamy agenta:

- jakie są dobre praktyki Playwrighta,
- jak bezpiecznie przechowywać credentiale,
- jakie mamy opcje,
- co agent rekomenduje.

To jest ważny pattern pracy z AI. Agent może być używany jak partner techniczny do konsultacji, a nie tylko jako narzędzie do generowania kodu.

W praktyce wygląda to tak:

1. Pokazujemy agentowi konkretny plik i problem.
2. Wklejamy fragment kodu, który nam się nie podoba.
3. Pytamy o opcje.
4. Prosimy o rekomendację.
5. Dopiero po wyborze rozwiązania prosimy o implementację.

![Discovery, decyzja, dopiero kod](images/l2-prompt.png)

## Wybrane rozwiązanie

Wybraliśmy prosty `.env` flow:

- `dotenv` jako dev dependency,
- `.env.example` commitowany do repo,
- `.env` tworzony lokalnie przez każdego developera,
- prawdziwe credentiale poza repo,
- `requiredEnv` zamiast fallbacków,
- dokumentacja w README.

To jest dobry kompromis dla projektu szkoleniowego:

- jest proste,
- łatwe do wyjaśnienia,
- działa lokalnie,
- dobrze przygotowuje pod CI/CD,
- usuwa credentiale z kodu.

W większych projektach można użyć CI/CD secrets albo secret managera. W tej lekcji chcemy jednak pattern, który kursant może łatwo zrozumieć i uruchomić lokalnie.

## Co zmieniło się w kodzie?

W tej sesji zmiana dotyczyła nie tylko jednego miejsca w konfiguracji. Agent musiał dotknąć kilku plików, bo `.env` flow ma sens dopiero wtedy, gdy jest spójny z testami, dokumentacją i lokalnym uruchomieniem.

Najważniejsze elementy zmiany:

- dodano `.env.example`,
- dodano `dotenv` do `package.json`,
- `playwright.config.ts` ładuje `.env` i `.env.local`,
- `support/config.ts` wymaga `API_LOGIN_USERNAME` i `API_LOGIN_PASSWORD`,
- `tests/api/users/signin.spec.ts` korzysta z credentiali przez `validLoginCredentials`,
- `README.md` opisuje konfigurację lokalnego `.env`.

To ważne, bo test także jest częścią zmiany. W scenariuszu `200` oczekiwany `username` nie powinien być ukrytym stringiem oderwanym od konfiguracji. Test powinien korzystać z tego samego źródła danych, które podajemy do requestu.

![Zmiany w L2](images/l2-folder.png)

Przed zmianą credentiale miały fallbacki w kodzie.

Po zmianie brakujące credentiale powodują jasny błąd:

```text
Missing required environment variable: API_LOGIN_USERNAME
```

To jest lepsze niż ciche użycie wartości zapisanej w repo.

## Dlaczego nie commitujemy `.env`?

`.env` jest plikiem lokalnym. Może zawierać:

- loginy,
- hasła,
- tokeny,
- klucze API,
- adresy środowisk,
- dane specyficzne dla developera.

Taki plik nie powinien trafiać do repozytorium.

Do repo trafia tylko `.env.example`, czyli szablon:

```text
API_BASE_URL=https://awesome.byst.re
API_LOGIN_USERNAME=
API_LOGIN_PASSWORD=
```

Szablon dokumentuje wymagane zmienne, ale nie zawiera sekretów.

## Dlaczego fail fast?

W `support/config.ts` dodajemy `requiredEnv`.

Jeśli zmienna nie istnieje, testy kończą się jasnym błędem już na początku.

To jest celowe. Dzięki temu:

- developer od razu wie, czego brakuje,
- testy nie korzystają przypadkiem z ukrytego fallbacku,
- CI/CD nie przechodzi na przypadkowych danych,
- konfiguracja projektu jest jawna.

Fail fast jest szczególnie ważny przy testach API, bo błędna konfiguracja może wyglądać jak błąd aplikacji.

## Pattern 2: review zmian przez agenta

![AI-generated code zawsze przechodzi review](images/l2-review.png)

Po implementacji prosimy agenta o review:

```text
Analyse current git diff changes, is it safe to commit them? Perform a code review. Can things be simplified?
```

To jest bardzo praktyczny pattern.

Agent może sprawdzić:

- czy credentiale nie zostały w kodzie,
- czy `.env.example` nie zawiera sekretów,
- czy README opisuje wymagane zmienne,
- czy zmiana nie jest zbyt skomplikowana,
- czy testy przechodzą.

Warto robić taki review przed commitem, szczególnie gdy zmiana dotyczy konfiguracji i sekretów.

## Dodatkowy wniosek z lekcji

![Dwa nowe patterny pracy z AI](images/l2-recap.png)

W tej lekcji najważniejsze są dwa patterny pracy z AI:

- przed implementacją robimy discovery: dyskutujemy z agentem o opcjach i dobrych praktykach,
- po implementacji robimy review: prosimy agenta o sprawdzenie diffu, uproszczenia i ryzyka.

## Źródła

Źródła do patternu pracy z agentem jako partnerem technicznym i do znaczenia review:

-  [GitHub Blog, Responsible AI pair programming with GitHub Copilot](https://github.blog/ai-and-ml/github-copilot/responsible-ai-pair-programming-with-github-copilot/)
- [GitHub Blog, Beyond prompt crafting: How to be a better partner for your AI pair programmer](https://github.blog/ai-and-ml/github-copilot/beyond-prompt-crafting-how-to-be-a-better-partner-for-your-ai-pair-programmer/)
- [GitHub Docs, Responsible use of GitHub Copilot code review](https://docs.github.com/en/copilot/responsible-use/code-review)
- [Martin Fowler, Patterns for Reducing Friction in AI-Assisted Development](https://martinfowler.com/articles/reduce-friction-ai/)
- [Google Research, Resolving code review comments with ML](https://research.google/blog/resolving-code-review-comments-with-ml/)

Źródła techniczne do `.env`, sekretów i konfiguracji:

- [Playwright, Environment variables and `.env` files](https://playwright.dev/docs/test-parameterize#env-files)
- [dotenv, README and configuration options](https://github.com/motdotla/dotenv#readme)
- [GitHub Actions, Using secrets in workflows](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets)
- [OWASP, Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
