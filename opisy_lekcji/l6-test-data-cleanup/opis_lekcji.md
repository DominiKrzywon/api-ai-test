# Lekcja 7: Cleanup danych testowych

![Lekcja 7 - Cleanup danych testowych](images/l7-discovery.jpg)

## Cel lekcji

Celem tej lekcji jest dodanie cleanupu do fixture `authenticatedUser`, tak aby testy sprzątały po sobie na współdzielonym środowisku.

W poprzedniej lekcji fixture:

- rejestrował użytkownika,
- logował go,
- zwracał dane do testu.

To wystarczało do uruchamiania testów, ale zostawiało po sobie rosnącą liczbę danych testowych. W tej lekcji dokładamy ostatni krok:

```text
register -> login -> use in test -> cleanup
```

## Materiały z lekcji

- [Wideo na Vimeo](https://vimeo.com/1197435114)
- [codex-podsumowanie-sesji.md](codex-podsumowanie-sesji.md)

## Co było punktem startowym?

Punktem startowym był folder `l6`, który miał już:

- fixture tworzący i logujący użytkownika,
- klienty HTTP dla auth i users,
- testy `signin`, `signup`, `me`,
- działający flow JWT dla endpointów chronionych.

Brakowało tylko jednego elementu: usuwania danych utworzonych przez test.

Na publicznym, współdzielonym środowisku to ma znaczenie. Jeśli każdy test stale dopisuje nowych użytkowników i niczego nie usuwa, środowisko z czasem robi się zaśmiecone, a utrzymanie wiarygodnych testów staje się trudniejsze.

## Pattern: pytamy agenta o rozwiązanie problemu

W tej lekcji szczególnie ważne jest to, że nie zaczynamy od znajomości rozwiązania.

Mamy problem:

- fixture tworzy dane,
- chcemy po sobie sprzątać,
- nie wiemy jeszcze, jaki endpoint będzie do tego najlepszy.

I właśnie z takim problemem zwracamy się do agenta:

- opisz możliwe opcje,
- sprawdź README,
- sprawdź `api-docs.json`,
- powiedz, jak można usunąć użytkownika.

To jest bardzo cenny pattern pracy z AI. Nie używamy agenta wyłącznie do implementacji gotowego pomysłu. Używamy go też do odkrywania rozwiązania.

## Dlaczego naming i spójność API pomagają agentowi?

W lekcji pojawia się ważna obserwacja: jeśli projekt jest nazywany sensownie, agentowi łatwiej samodzielnie trafić na właściwe rozwiązanie.

W `api-docs.json` były dwa endpointy związane z usuwaniem użytkownika:

- `DELETE /api/v1/users/{username}`,
- `DELETE /api/v1/users/{username}/right-to-be-forgotten`.

Agent potrafił znaleźć właściwy trop właśnie dlatego, że nazewnictwo endpointu było sensowne i zgodne z intencją biznesową.

To kolejny praktyczny wniosek: dobra struktura i dobre nazwy pomagają nie tylko ludziom, ale też agentom.

## Jak wybrano właściwy mechanizm cleanupu?

![Endpoint cleanupu użytkownika](images/l7-endpoint.jpg)

Nie wystarczyło znaleźć endpoint w dokumentacji. Trzeba było jeszcze sprawdzić, jak zachowuje się live API.

Eksploracja pokazała, że:

- zwykłe `DELETE /api/v1/users/{username}` zwraca `403`,
- `right-to-be-forgotten` zwraca `204`,
- po takim usunięciu ponowne logowanie tego użytkownika już nie działa.

To oznacza, że drugi endpoint rzeczywiście nadaje się do cleanupu testowego.

To ważny moment lekcji: agent nie zgaduje wyłącznie na podstawie nazwy endpointu, tylko weryfikuje jego realne zachowanie.

## Cleanup w fixture

![Pełny cykl fixture](images/l7-fixture.jpg)

Po implementacji fixture działa według bardziej kompletnego scenariusza:

1. rejestruje użytkownika,
2. loguje go,
3. przekazuje dane do testu,
4. po zakończeniu testu usuwa konto przez `right-to-be-forgotten`.

Playwright fixture bardzo dobrze się do tego nadają, bo pozwalają wykonać logikę:

- przed testem,
- przekazać wynik do testu,
- wykonać teardown po `await use(...)`.

To jest jeden z powodów, dla których fixture są tak silnym narzędziem w projektach testowych.

## Refaktoryzacja na język biznesowy

Po implementacji kod został jeszcze uproszczony i nazwany bardziej biznesowo.

Zamiast jednej dłuższej sekwencji wywołań dostajemy małe kroki:

- `registerUser`,
- `loginUser`,
- `forgetUser`.

To poprawia czytelność i dobrze pokazuje intencję. W kodzie infrastrukturalnym taka nazwa jest często ważniejsza niż sam techniczny detal requestu.

## Dlaczego to jest ważne?

Ta lekcja pokazuje dwie praktyczne rzeczy.

Po pierwsze, środowisko współdzielone wymaga odpowiedzialności. Testy nie powinny zostawiać po sobie śmieci, jeśli istnieje rozsądny sposób na cleanup.

Po drugie, agent może pomóc nie tylko w pisaniu kodu, ale też w odnalezieniu sensownego rozwiązania tam, gdzie człowiek ma dopiero intuicję, a nie pełny plan.

To bardzo dobry przykład bardziej "produktowego" sposobu pracy:

- myślimy o efekcie, który chcemy uzyskać,
- pytamy agenta o możliwe drogi,
- weryfikujemy rozwiązanie na żywym systemie,
- dopiero potem wdrażamy je do frameworku testowego.

## Źródła

- [Playwright, Fixtures](https://playwright.dev/docs/test-fixtures)
- [Playwright, API testing](https://playwright.dev/docs/api-testing)
- [OWASP, Test Data Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Test_Data_Management_Cheat_Sheet.html)
- [OWASP, REST Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html)
