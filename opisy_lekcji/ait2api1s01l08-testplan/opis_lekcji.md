# Lekcja 8: Testplan

![Lekcja 8 - Testplan](images/l8-title.webp)

## Kod startowy i rezultat

- **Zacznij od:** [`l7`](https://github.com/AI-Testers-pl/ait2api1-api-ai/tree/master/l7) - projektu z pełnym cyklem setupu i cleanupu użytkownika.
- **Rezultat po lekcji:** [`l8`](https://github.com/AI-Testers-pl/ait2api1-api-ai/tree/master/l8) - projektu z żywym `api-test-plan.md` oraz testami refresh tokena i logoutu.

## O co naprawdę chodzi w tej lekcji?

Na początku projektu testowego można działać liniowo: wybieramy endpoint, piszemy test, robimy review. Po kilku lekcjach taki styl przestaje wystarczać. Mamy już `signin`, `signup`, OpenAPI, Swagger UI, fixture zalogowanego użytkownika i cleanup. Pojawia się pytanie: co dalej, w jakiej kolejności i skąd będziemy wiedzieć, że pokrycie rośnie w sensowny sposób?

Ta lekcja przywraca test plan jako praktyczne narzędzie pracy. Nie chodzi o ciężki dokument projektowy, którego nikt nie aktualizuje. Chodzi o żywy artefakt, który pomaga wybierać następne endpointy, zapisywać status, notować ryzyka i utrzymywać spójność decyzji.

![Test plan jako artefakt pracy](images/l8-test-plan.webp)

## Ścieżka AI: planowanie staje się tańsze

Test plany często kojarzą się z dużym kosztem utrzymania. AI zmienia tę kalkulację. Model może pomóc przygotować draft, pogrupować endpointy, zaproponować fazy i wskazać obszary ryzyka. Człowiek nadal musi zrobić review, ale nie zaczyna od pustej strony.

W tej lekcji AI nie służy tylko do generowania kodu. Służy do porządkowania pracy. To ważna zmiana mentalna: agent może być narzędziem projektowania procesu testowego, a nie tylko narzędziem implementacji kolejnego speca.

![Trackowalny plan testów API](images/l8-trackable-plan.webp)

Dobry plan jest trackowalny. Powinno być widać, które endpointy są pokryte, które czekają, które wymagają decyzji backendu i które są zbyt niepewne, żeby od razu automatyzować. Taki dokument pomaga też agentowi w kolejnych sesjach, bo daje mu aktualny kontekst roadmapy testów.

Po każdej lekcji plan powinien dostać konkretną aktualizację, a nie ogólną notatkę "zrobione". Przydatne statusy to na przykład: `covered`, gdy test automatyczny potwierdza kontrakt; `blocked`, gdy zachowanie wymaga decyzji backendu; `manual-only for now`, gdy automatyzacja byłaby krucha; oraz `candidate for automation`, gdy endpoint jest rozpoznany, ale jeszcze nie ma implementacji. Dzięki temu plan mówi nie tylko, ile testów istnieje, ale też dlaczego niektóre przypadki czekają.

## Ścieżka API i Playwright: refresh, logout i granice kontraktu

W części implementacyjnej lekcja dotyka endpointów sesyjnych:

```text
POST /api/v1/users/refresh
POST /api/v1/users/logout
```

To dobre przykłady endpointów, przy których łatwo pomylić kontrakt z domysłem. Refresh token ma przedłużać albo odnawiać sesję zgodnie z zachowaniem API. Logout może oznaczać różne rzeczy w zależności od implementacji. W systemach opartych o JWT nie zawsze oznacza natychmiastową nieważność już wydanego access tokena.

![Endpointy testowane w lekcji](images/l8-endpoints.webp)

Dlatego test powinien potwierdzać to, co jest uzgodnione i obserwowalne, a nie to, co wydaje nam się "naturalne". Jeśli backend nie gwarantuje unieważnienia tokena, test nie powinien utrwalać takiego założenia. To samo dotyczy fixture: wspólny kod pomocniczy nie może opierać się na niepotwierdzonym zachowaniu, bo wtedy wiele testów odziedziczy fałszywe założenie.

Gdy semantyka tokenów jest celowo niejednoznaczna albo zależna od implementacji, dobry test może sprawdzać tylko bezpieczną część kontraktu: poprawny status odpowiedzi, wymagany format body i zachowanie potwierdzone przez backend. Resztę warto zapisać w planie jako pytanie albo ryzyko, zamiast kodować domysł w automatyzacji.

## Jak przenieść ten wzorzec do własnego projektu?

Gdy liczba endpointów rośnie, stwórz lekki plan pokrycia. Nie musi być formalny. Powinien jednak zawierać listę endpointów, status, priorytet, typ autoryzacji, najważniejsze ryzyka i decyzje, których jeszcze brakuje. Taki plan można później aktualizować po każdej implementacji.

Przy endpointach związanych z sesją zachowaj szczególną ostrożność. Testuj potwierdzony kontrakt, a nie intuicję. Jeżeli zachowanie security jest niejasne, zapisz pytanie do backendu albo odłóż automatyzację konkretnego przypadku do czasu doprecyzowania.

## Materiały z lekcji

- [Wideo na Vimeo](https://vimeo.com/1198400829)
- [chatgpt-prompt.txt](chatgpt-prompt.txt)
- [codex-podsumowanie-sesji.md](codex-podsumowanie-sesji.md)

## Źródła i materiały dodatkowe

- [Playwright, API testing](https://playwright.dev/docs/api-testing)
- [Playwright, Fixtures](https://playwright.dev/docs/test-fixtures)
- [JWT Introduction](https://jwt.io/introduction)
- [OWASP, REST Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html)
- [OWASP, Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
