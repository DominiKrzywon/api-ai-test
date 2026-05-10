# Lekcja 3: Testy API dla endpointu signup

![Lekcja 3 — tytuł](images/l3-title.png)

## Cel lekcji

Celem tej lekcji jest przygotowanie testów API dla rejestracji użytkownika.

Pracujemy na endpointcie:

```text
POST /api/v1/users/signup
```

Lekcja pokazuje kolejny praktyczny pattern pracy z agentem:

- najpierw prosimy agenta o eksplorację endpointa,
- potem pytamy, czy podczas eksploracji znalazł błędy,
- dopiero później prosimy o implementację testów,
- po wygenerowaniu kodu robimy review,
- poprawiamy nazwy, strukturę i nadmiarowe zachowania agenta,
- na końcu uruchamiamy testy.

## Materiały z lekcji

- [codex-podsumowanie-sesji.md](codex-podsumowanie-sesji.md)

## Co było punktem startowym?

Punktem startowym był folder `l3`.

Na początku lekcji projekt miał już:

- testy API dla `POST /api/v1/users/signin`,
- klienta HTTP,
- typy requestów i response'ów,
- wspólne asercje HTTP,
- konfigurację opartą o `.env`,
- działające testy logowania.

Przed pracą trzeba było odtworzyć lokalny `.env`, ponieważ prawdziwy plik `.env` nie jest commitowany do repozytorium. Warto też pamiętać, że jeśli używamy własnych credentiali zamiast danych szkoleniowych, test logowania może wymagać aktualizacji oczekiwanych danych profilu.

## Pattern: najpierw eksploracja, potem implementacja

![Najpierw eksploracja endpointa](images/l3-exploration.png)

W tej lekcji nie zaczynamy od prompta "napisz testy".

Najpierw prosimy agenta, żeby sprawdził endpoint rejestracji eksploracyjnie:

```text
I wish to cover /users/signup tests now. Before I start please perform some exploratory tests, see README.md and api-docs.json on how to perform them
```

To wykorzystuje wcześniejszy context engineering. Agent ma już w projekcie README i dokumentację API, więc może sam znaleźć endpoint, request schema, kody odpowiedzi i przykłady uruchomienia zapytań.

Po eksploracji warto zadać krótkie pytanie:

```text
where there any bugs?
```

W tej sesji agent nie znalazł blokujących błędów produktu. Dopiero wtedy przechodzimy do implementacji testów.

![Prompt dla agenta](images/l3-prompt.png)

## Dlaczego rejestracja wymaga losowych danych?

Signin można testować na stałym użytkowniku, ale signup działa inaczej.

Rejestracja tworzy nowego użytkownika, więc używanie stałych danych szybko prowadziłoby do konfliktów:

- username może być już zajęty,
- email może być już zajęty,
- test może przechodzić tylko raz,
- kolejne uruchomienie może zwracać `400` zamiast `201`.

Dlatego w tej lekcji prosimy agenta o generator danych testowych i użycie Faker.js.

Generator powinien tworzyć dane:

- losowe,
- realistyczne,
- zgodne ze schematem API,
- wystarczająco unikalne,
- możliwe do nadpisania w konkretnych testach negatywnych.

## Faker.js i generator użytkowników

![Generator danych testowych](images/l3-generator.png)

W lekcji pojawia się nowy element projektu: generator użytkowników.

Zamiast tworzyć payload rejestracji ręcznie w każdym teście, wydzielamy generator:

```text
generator/user-generator.ts
```

Generator odpowiada za przygotowanie poprawnego `SignupRequest`. Dzięki temu testy mogą skupiać się na scenariuszu, a nie na szczegółach budowania danych.

Ważny detal z lekcji: jeśli agent dodaje nową bibliotekę, warto zweryfikować ją samodzielnie. W tym przypadku sprawdzamy Faker.js i jego wersję w npm. To dobry nawyk przy pracy z agentami, bo agent może dobrać zależność poprawnie, ale nadal warto świadomie zaakceptować nową bibliotekę w projekcie.

## Jakość nazw i struktury

Po pierwszej implementacji agent stworzył folder z nazwą zaczynającą się wielką literą. W projekcie JavaScript/TypeScript taki pattern wyglądał niespójnie, więc został poprawiony.

Finalnie używamy folderu:

```text
generator
```

Poprawiona została też nazwa metody generatora.

Nazwa w stylu `signupUser` sugeruje, że metoda wykonuje rejestrację. To nie jest prawda: metoda tylko generuje dane użytkownika.

Lepsza nazwa to:

```text
generateUser
```

To jest ważny przykład review kodu wygenerowanego przez agenta. Kod może działać, ale nadal warto poprawić nazwy, bo nazwy budują zrozumienie projektu.

## Nadgorliwość agenta

Agent dodał cleanup utworzonego użytkownika. To technicznie może mieć sens, ale w tej lekcji było zbyt wcześnie na taki poziom złożoności.

Na tym etapie usuwamy cleanup, żeby test był prostszy i łatwiejszy do omówienia.

To jest ważny pattern pracy z AI:

- agent często chce zrobić "więcej",
- nie każde "więcej" jest lepsze,
- czasem warto uprościć rozwiązanie,
- szczególnie w projekcie szkoleniowym.

## Jakie testy powstały?

Testy zostały ułożone według kodów odpowiedzi.

### `201`

Pozytywny test rejestruje losowego użytkownika i sprawdza:

- status `201`,
- brak cache'owania,
- pustą odpowiedź,
- opcjonalnie: czy nowo utworzony użytkownik może się zalogować.

Logowanie po rejestracji jest dodatkowym potwierdzeniem, że konto działa. Nie trzeba jednak ponownie szczegółowo sprawdzać całej odpowiedzi logowania, bo ten zakres był już testowany w lekcji o signin.

### `400`

Negatywne testy sprawdzają między innymi:

- zajęty username,
- zajęty email,
- dane niespełniające schematu rejestracji.

Dla zajętego emaila lepszym rozwiązaniem było dodanie znanego emaila użytkownika do konfiguracji, zamiast wykonywać dodatkowe logowanie tylko po to, żeby go odczytać.

To pokazuje ważną zasadę: test powinien robić tylko tyle setupu, ile naprawdę potrzebuje.

## Given, when, then

W testach zachowujemy czytelny układ:

```text
given - przygotowanie danych
when  - wykonywana akcja
then  - asercje
```

Ten pattern był już obecny wcześniej i agent zastosował go również w testach rejestracji. To dobry znak: kolejne lekcje budują spójny styl projektu.

## Review po implementacji

![Review kodu wygenerowanego przez agenta](images/l3-review.png)

Po wygenerowaniu kodu robimy review razem z agentem.

W tej lekcji review dotyczyło między innymi:

- nazw folderów,
- nazw metod,
- tego, czy cleanup jest potrzebny,
- tego, czy dane testowe są tworzone w dobrym miejscu,
- tego, czy dodatkowe logowanie w testach jest potrzebne,
- tego, czy testy są uporządkowane i czytelne.

Na końcu uruchamiamy testy i dopiero wtedy uznajemy zmianę za gotową.

## Dlaczego to jest ważne?

![Workflow lekcji](images/l3-recap.png)

Ta lekcja pokazuje, że praca z agentem nie polega tylko na wygenerowaniu kodu.

Dobry workflow wygląda tak:

1. Dajemy agentowi kontekst.
2. Prosimy o eksplorację.
3. Dopytujemy o obserwacje i potencjalne bugi.
4. Prosimy o implementację.
5. Czytamy kod.
6. Poprawiamy nazwy, strukturę i nadmiarowe elementy.
7. Uruchamiamy testy.
8. Robimy review przed commitem.

To jest szczególnie ważne przy testach API, bo testy szybko stają się dokumentacją zachowania systemu. Jeśli generator, klient API i asercje są dobrze wydzielone, projekt łatwiej rozwijać w kolejnych lekcjach.

## Źródła

- [Playwright, API testing](https://playwright.dev/docs/api-testing)
- [Faker, Getting Started](https://fakerjs.dev/guide/)
- [Faker, Localization](https://fakerjs.dev/guide/localization)
- [Martin Fowler, Patterns for Reducing Friction in AI-Assisted Development](https://martinfowler.com/articles/reduce-friction-ai/)
