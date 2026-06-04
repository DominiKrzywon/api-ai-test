# Lekcja 8: Testplan

![Lekcja 8 - Testplan](images/l8-test-plan.jpg)

## Cel lekcji

Celem tej lekcji są tak naprawdę dwa powiązane tematy:

- uporządkowanie dalszej pracy przez test plan API,
- pokrycie testami endpointów sesyjnych:

```text
POST /api/v1/users/refresh
POST /api/v1/users/logout
```

Lekcja pokazuje, że AI nie służy tylko do generowania pojedynczych testów. Może też pomóc uporządkować roadmapę, status pokrycia i kolejność dalszych działań.

## Materiały z lekcji

- [Wideo na Vimeo](https://vimeo.com/1198400829)
- [chatgpt-prompt.txt](chatgpt-prompt.txt)
- [codex-podsumowanie-sesji.md](codex-podsumowanie-sesji.md)

## Co było punktem startowym?

Punktem startowym był folder `l7`, w którym mieliśmy już:

- testy `signin` i `signup`,
- test `users/me`,
- fixture zalogowanego użytkownika,
- cleanup danych testowych,
- testy OpenAPI i Swagger UI.

Projekt był już na etapie, w którym pojedyncze testy przestają wystarczać. Potrzebujemy też widzieć:

- co mamy już pokryte,
- co jeszcze zostało,
- które endpointy są łatwiejsze,
- które wymagają głębszego wejścia w backend i autoryzację.

## Pattern 1: test plan wraca dzięki AI

W lekcji pojawia się temat, który wielu osobom kojarzy się z bardziej formalnym testowaniem: test plan.

Tradycyjnie test plany bywały krytykowane za koszt czasowy. Trzeba było je napisać, utrzymać, reviewować i aktualizować.

W tym workflow ten argument staje się słabszy, bo draft planu może przygotować AI. Człowiek nie traci czasu na pisanie wszystkiego od zera, tylko:

- formułuje oczekiwania,
- reviewuje wynik,
- poprawia i doprecyzowuje plan,
- aktualizuje go przy kolejnych lekcjach.

To jest ważna zmiana: AI obniża koszt formalizacji pracy, więc niektóre praktyki, które wcześniej wydawały się za ciężkie, znów stają się opłacalne.

## Dlaczego plan musi być trackowalny?

![Trackowalny plan testów API](images/l8-trackable-plan.jpg)

W tej lekcji plan nie ma być tylko ładnym dokumentem.

Ma być narzędziem pracy, które:

- pokazuje status endpointów,
- pomaga decydować, co robić dalej,
- rozdziela pracę na fazy,
- podpowiada kolejność od łatwiejszych do trudniejszych,
- przypomina zasady projektu, na przykład że każdy endpoint ma mieć osobny plik testowy.

To jest bardzo dobry pattern dla większego zestawu testów API. W pewnym momencie nie wystarczy już "mieć coś w głowie". Potrzebny jest artefakt, do którego można wracać i który można kopiować do kolejnych lekcji.

## Pattern 2: hybrydowy workflow z różnymi modelami

W materiale pojawia się też praktyczny workflow:

- draft długiego planu może powstać w narzędziu webowym,
- potem inny agent, już w repozytorium, porządkuje go z uwzględnieniem realnego kodu i backendu.

To jest sensowny pattern cost savingu i pracy wieloetapowej:

- jeden model generuje szkic,
- drugi model osadza go w konkretnym projekcie,
- człowiek zachowuje kontrolę nad wynikiem.

Nie chodzi tu o "wybór najlepszego modelu raz na zawsze", tylko o praktyczne wykorzystanie mocnych stron różnych narzędzi.

## Refresh token jako osobny kontrakt

![Endpointy testowane w lekcji](images/l8-endpoints.jpg)

Po uporządkowaniu planu przechodzimy do testów endpointu:

```text
POST /api/v1/users/refresh
```

To ważny moment, bo pojawia się drugi rodzaj tokena: `refreshToken`.

Testy sprawdzają nie tylko pozytywny scenariusz, ale też zachowania kontraktowe:

- poprawne odświeżenie tokenu,
- walidację pustego refresh tokena,
- odrzucenie nieznanego tokena,
- odrzucenie starego tokena po rotacji.

To pokazuje, że testy API nie muszą kończyć się na "czy działa happy path". Warto sprawdzać też zasady sesji i rotacji, bo to właśnie one często niosą największe ryzyka bezpieczeństwa i regresji.

## Logout i granica odpowiedzialności testu

Drugim endpointem jest:

```text
POST /api/v1/users/logout
```

Tutaj lekcja robi się szczególnie ciekawa, bo pojawia się pytanie:

czy logout powinien natychmiast unieważniać także access token?

Na pierwszy rzut oka mogłoby się wydawać, że tak. Ale po analizie backendu i zachowania aplikacji okazuje się, że system działa w modelu stateless JWT:

- logout usuwa refresh tokeny,
- access token może pozostać ważny aż do wygaśnięcia,
- natychmiastowe unieważnianie access tokenów wymagałoby dodatkowego mechanizmu po stronie serwera.

To bardzo ważna lekcja testerska. Nie każdy zaskakujący detal jest od razu bugiem. Czasem to po prostu decyzja architektoniczna, którą trzeba potwierdzić z zespołem i jasno udokumentować.

## Test kontraktu, a nie test domysłów

Jednym z najważniejszych wniosków tej lekcji jest rozróżnienie:

- testujemy potwierdzony kontrakt,
- nie testujemy własnych domysłów o tym, jak system "powinien" działać.

Dlatego test `logout` skupia się na tym, co jest realnie potwierdzone:

- endpoint działa,
- brak JWT daje `401`,
- błędny JWT daje `401`,
- refresh token staje się nieważny po logout.

Z kolei zachowanie access tokena po logout nie zostaje zakodowane jako twarde wymaganie, dopóki zespół tego jednoznacznie nie potwierdzi.

## Fixture też musi być ostrożny

W review poprawiono również cleanup fixture, żeby nie opierał się bezwarunkowo na założeniu, że access token po logout zawsze będzie działał.

To dobra praktyka. Kod wspólny powinien być odporny na niejednoznaczności kontraktu i nie powinien utrwalać założeń, których nie mamy potwierdzonych.

## Dlaczego to jest ważne?

Ta lekcja pokazuje dwa poziomy dojrzałości projektu testowego.

Pierwszy poziom to same testy endpointów.

Drugi poziom to:

- planowanie pokrycia,
- śledzenie statusu,
- praca z backendem jako źródłem prawdy,
- odróżnianie kontraktu od implementacyjnych szczegółów,
- aktualizowanie wspólnego artefaktu, takiego jak `api-test-plan.md`.

To właśnie na tym etapie automatyzacja zaczyna przypominać świadomie rozwijany produkt, a nie zbiór przypadkowych testów.

## Źródła

- [Playwright, API testing](https://playwright.dev/docs/api-testing)
- [Playwright, Fixtures](https://playwright.dev/docs/test-fixtures)
- [JWT Introduction](https://jwt.io/introduction)
- [OWASP, REST Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html)
- [OWASP, Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
