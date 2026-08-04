# Lekcja 3: Testy API dla endpointu signup

![Lekcja 3 - tytuł](images/l3-title.webp)

## O co naprawdę chodzi w tej lekcji?

`signup` wygląda jak naturalne rozwinięcie lekcji o `signin`, ale testowanie rejestracji ma inny charakter. Logowanie pracuje na istniejącym użytkowniku. Rejestracja tworzy nowy stan w systemie. To oznacza, że test musi myśleć o danych testowych, unikalności i konsekwencjach wielokrotnego uruchamiania suite.

Ta lekcja pokazuje moment, w którym testy API zaczynają potrzebować własnych małych narzędzi: generatora użytkowników, klienta HTTP i sensownego podziału odpowiedzialności. Bez tego każdy test będzie sam budował dane i wysyłał requesty w trochę innym stylu.

## Ścieżka AI: eksploracja przed implementacją

Agent może napisać testy szybciej niż człowiek, ale tylko wtedy, gdy wie, co naprawdę ma sprawdzić. Przy `signup` szczególnie łatwo o fałszywe założenia: jakie pola są wymagane, jakie statusy zwraca API, czy email musi być unikalny, jak wygląda odpowiedź błędu i które pola odpowiedzi są stabilne.

![Najpierw eksploracja endpointa](images/l3-exploration.webp)

Dlatego przed implementacją warto poprosić agenta o eksplorację endpointu. Niech sprawdzi dokumentację, wykona przykładowe requesty i opisze obserwacje. W ten sposób agent sam buduje kontekst zadania, a człowiek może ocenić, czy proponowane przypadki testowe wynikają z realnego kontraktu API.

W tej lekcji pojawia się też dobry przykład kontroli nad agentem. Jeżeli agent dodaje zbyt dużo logowania, miesza helpery z testami albo tworzy niepotrzebne abstrakcje, review powinno to zatrzymać. AI ma przyspieszać pracę, ale nie powinno dyktować architektury projektu testowego bez kontroli.

Jeśli w interfejsie agenta pojawia się komenda `/review`, oznacza ona prośbę o przejrzenie bieżących zmian lub diffu przed zaakceptowaniem wyniku. To nie zastępuje ludzkiego review. Pomaga szybko znaleźć niespójne nazwy, duplikację, brakujące testy i ryzykowne decyzje, które następnie ocenia autor projektu.

![Prompt dla agenta](images/l3-prompt.webp)

## Ścieżka API i Playwright: dane testowe jako część projektu

Test `signup` nie powinien używać stałego emaila ani stałej nazwy użytkownika. Taki test przejdzie raz, a potem zacznie zależeć od stanu środowiska. Dlatego potrzebujemy generatora danych, który tworzy unikalnego użytkownika w przewidywalny sposób.

![Generator danych testowych](images/l3-generator.webp)

Generator nie jest ozdobnikiem. To granica odpowiedzialności. Test nie powinien wiedzieć, jak dokładnie budujemy losowy email, jakiego prefiksu używamy i jak pilnujemy unikalności. Test powinien widzieć gotowego użytkownika i sprawdzać zachowanie endpointu.

W Playwright test API powinien pozostać czytelny: przygotuj dane, wyślij request, sprawdź status i stabilne pola odpowiedzi. Jeżeli w teście zaczyna pojawiać się dużo logiki generowania, parsowania albo formatowania, to znak, że część odpowiedzialności powinna trafić do helpera, klienta albo asercji.

![Review kodu wygenerowanego przez agenta](images/l3-review.webp)

## Jak przenieść ten wzorzec do własnego projektu?

Każdy endpoint, który tworzy stan, wymaga strategii danych testowych. Zacznij od pytania, czy test może użyć danych statycznych, czy potrzebuje danych generowanych per uruchomienie. Przy rejestracji prawie zawsze potrzebujesz unikalności.

Potem zdecyduj, gdzie kończy się generator, gdzie zaczyna klient API, a gdzie jest właściwy test. Dobra struktura sprawia, że kolejne testy są krótsze i bardziej zrozumiałe. Zła struktura sprawia, że każdy scenariusz kopiuje techniczne szczegóły i coraz trudniej ocenić, co naprawdę jest testowane.

Unikalne dane rozwiązują problem ponownego uruchomienia testu, ale nie rozwiązują całego cyklu życia danych. Na małym etapie kursu wystarczy generować nowych użytkowników, bo dzięki temu testy nie zderzają się ze sobą. W większym projekcie trzeba wrócić do pytania o cleanup, izolowane środowisko albo prefiksy danych testowych. W przeciwnym razie poprawnie działający test może stopniowo zaśmiecać system, na którym pracuje cały zespół.

![Workflow lekcji](images/l3-recap.webp)

## Kod startowy i rezultat lekcji

Rozpocznij w folderze [l3](https://github.com/AI-Testers-pl/ait2api1-api-ai/tree/master/l3), który zawiera testy logowania i konfigurację `.env`. Rezultat lekcji znajduje się w folderze [l4](https://github.com/AI-Testers-pl/ait2api1-api-ai/tree/master/l4): dochodzą testy `signup`, generator losowych użytkowników oraz rozszerzony klient autoryzacji.

## Materiały z lekcji

- [Wideo na Vimeo](https://vimeo.com/1190946082)
- [codex-podsumowanie-sesji.md](codex-podsumowanie-sesji.md)
- [chatgpt-prompt.txt — rekonstrukcja dyktowanego prompta](chatgpt-prompt.txt)

## Źródła i materiały dodatkowe

- [Playwright, API testing](https://playwright.dev/docs/api-testing)
- [Faker, Getting Started](https://fakerjs.dev/guide/)
- [Faker, Localization](https://fakerjs.dev/guide/localization)
- [Martin Fowler, Patterns for Reducing Friction in AI-Assisted Development](https://martinfowler.com/articles/reduce-friction-ai/)
