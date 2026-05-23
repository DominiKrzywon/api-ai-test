# Workflow automatyzacji API

Ten workflow został utrwalony po sesji z pokrywaniem kolejnej paczki endpointów w `l8`.

## 1. Zacznij od eksploracji

Przed pisaniem testów automatycznych:

- przeczytaj `api-test-plan.md`,
- sprawdź `api-docs.json`,
- obejrzyj istniejące testy i klientów HTTP,
- wykonaj eksploracyjne requesty do żywej aplikacji.

Celem jest potwierdzenie, czy endpoint działa zgodnie z dokumentacją, zanim jego zachowanie zostanie zakodowane jako test regresji.

## 2. Zapisz wyniki eksploracji

Wyniki dopisz do `api-test-plan.md`:

- rzeczywiste statusy,
- stabilne pola, które można asertować dokładnie,
- dynamiczne pola, które wymagają asercji strukturalnych,
- rozbieżności między OpenAPI a aplikacją,
- zachowania, które wyglądają jak bug i powinny trafić do ticketu.

## 3. Przygotuj plan implementacji

Zanim powstanie kod, przygotuj krótki plan:

- jakie typy trzeba dodać,
- jacy klienci HTTP są potrzebni,
- jakie pliki speców powstaną,
- jakie statusy będą pokryte,
- czego celowo nie automatyzujemy,
- jak zostaną uruchomione testy.

Plan powinien być oparty o OpenAPI, eksplorację i istniejące wzorce projektu.

## 4. Implementuj testy

Podczas implementacji:

- trzymaj jeden plik testowy na jedną operację endpointu,
- inicjalizuj klientów w `test.beforeEach`,
- używaj komentarzy `given`, `when`, `then`,
- grupuj testy po statusach w kolejności rosnącej,
- stosuj typy DTO tam, gdzie zwiększają czytelność,
- unikaj kruchych asercji dla danych dynamicznych,
- nie utrwalaj w testach zachowania, które wygląda jak bug.

## 5. Review i poprawki

Po implementacji:

- uruchom najpierw nowe testy,
- popraw nazwy, asercje i duplikację, jeśli pierwszy run pokaże problem,
- uruchom pełny suite,
- sprawdź diff,
- zaktualizuj `api-test-plan.md`.

## 6. Podsumowanie

Na końcu warto zapisać:

- jakie endpointy zostały pokryte,
- jakie pliki dodano,
- jakie decyzje testowe podjęto,
- wynik nowych testów,
- wynik pełnego suite,
- wykryte bugi albo rozbieżności kontraktu.
