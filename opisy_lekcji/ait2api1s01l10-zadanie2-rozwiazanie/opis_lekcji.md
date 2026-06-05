# Lekcja 10: Zadanie 2 - rozwiązanie

![Lekcja 10 - Zadanie 2 rozwiązanie](images/l10-title.webp)

## O co naprawdę chodzi w tej lekcji?

Ta lekcja pokazuje rozwiązanie zadania z poprzedniego filmu, ale jej najważniejszy temat jest szerszy niż samo dopisanie testów. Chodzi o sposób pracy, w którym agent AI nie zaczyna od produkowania kodu, tylko najpierw sprawdza aktualny stan projektu, czyta plan testów, eksploruje API i dopiero potem proponuje implementację.

W praktyce oznacza to przejście od promptu typu "napisz testy" do procesu, w którym nadal kontrolujesz jakość. Agent może pisać szybciej, ale to Ty decydujesz, czy rozumie kontrakt API, czy znalazł istotne ryzyka, czy nie zautomatyzował błędu backendu jako oczekiwanego zachowania i czy wynik pasuje do standardów projektu.

W tym rozwiązaniu szczególnie ważny jest moment eksploracji. Agent przed implementacją sprawdza endpointy na żywo i znajduje rzeczy, które są cenne testersko: nieudokumentowaną odpowiedź `400` oraz problem z obsługą błędnego payloadu dla promptów. To nie są tylko przeszkody w automatyzacji. To materiał na zgłoszenie do zespołu developerskiego.

## Ścieżka AI: od eksploracji do procedury

Najważniejszy wzorzec z tej lekcji to świadome spowolnienie początku pracy. Najpierw prosisz agenta o sprawdzenie planu testów i kontraktu API. Potem prosisz go o eksplorację live endpointów. Dopiero gdy wiesz, co działa, co jest nieudokumentowane i czego nie warto automatyzować bez decyzji zespołu, przechodzisz do planu implementacji.

![Struktura dodana w rozwiązaniu](images/l10-project-structure.webp)

Ten rytm ma praktyczny sens. Jeżeli agent od razu generuje testy, może utrwalić przypadkowe zachowanie API. Jeżeli najpierw raportuje obserwacje, możesz oddzielić trzy rzeczy: stabilny kontrakt, backendowy bug oraz zachowanie niejasne, które wymaga decyzji. To jest różnica między "AI napisało testy" a realnym testowaniem z użyciem AI.

W drugiej części lekcji pojawia się zapowiedź kolejnego poziomu pracy: procedury, którą można potem zamienić w skill. Najpierw powtarzasz z agentem proces ręcznie: eksploracja, findings, plan, implementacja, review i testy. Gdy ten proces zaczyna być powtarzalny, warto go spisać, żeby kolejne zadania nie zaczynały się od zera.

![Workflow jako kandydat na skill](images/l10-workflow-to-skill.webp)

To jest też dobry przykład tego, dlaczego warto utrzymywać artefakty projektowe. `api-test-plan.md`, fixture zalogowanego użytkownika, klienci API, typy odpowiedzi i styl `given/when/then` działają jak tory. Na początku musisz opisać agentowi dużo szczegółów. Później wystarczy krótszy prompt, bo agent może dopasować się do istniejącej struktury.

![Kontekst skraca prompt](images/l10-context-shorter-prompts.webp)

## Ścieżka API i Playwright: stabilne pokrycie zamiast samych statusów

Od strony API lekcja rozwija zadanie z ośmioma endpointami: `traffic`, `products` oraz promptami użytkownika. Najważniejsze nie jest to, że każdy endpoint dostał osobny test, tylko to, jak dobrano asercje do charakteru endpointu.

Endpointy `traffic` są publiczne, ale nadal mają kontrakt. Test `GET /api/v1/traffic/info` może sprawdzić konkretne pola odpowiedzi, bo są deterministyczne. Test `GET /api/v1/traffic/logs` powinien być ostrożniejszy: logi są zależne od aktywności aplikacji, więc lepiej sprawdzać strukturę strony, rozmiar odpowiedzi i kształt wpisów niż dokładną liczbę elementów.

Endpointy `products` wymagają zalogowanego użytkownika. Dobre rozwiązanie nie zgaduje identyfikatora produktu. Najpierw pobiera listę produktów, wybiera istniejący element i dopiero na tej podstawie sprawdza szczegół. Dzięki temu test jest odporniejszy na różnice między środowiskami i danymi startowymi.

Endpointy promptów użytkownika pokazują inny wzorzec: test aktualizacji powinien potwierdzić trwałość zmiany. Sam status `200` po `PUT` nie wystarcza. Sensowny test zapisuje nowy prompt, a potem wykonuje `GET`, żeby sprawdzić, czy API rzeczywiście zwraca zapisaną wartość. To jest prosty, ale bardzo ważny model testowania endpointów zapisujących stan.

## Jak przenieść ten wzorzec do własnego projektu?

Najprostsza reguła brzmi: nie proś agenta od razu o kod, jeśli nie masz jeszcze mapy ryzyk. Przy kolejnym zestawie endpointów zacznij od pytania o aktualne pokrycie, potem poproś o eksplorację kontraktu i live API, a dopiero później zaakceptuj plan implementacji.

Warto też wymagać od agenta małych, czytelnych artefaktów. Plan implementacji powinien mówić, jakie pliki powstaną, które helpery zostaną użyte i jakie przypadki będą sprawdzane. Raport po pracy powinien pokazać, które testy przeszły, co zmieniło się w planie testów i czy są findings do zgłoszenia poza automatyzacją.

Największe ryzyko w takim trybie pracy polega na tym, że agent brzmi pewnie nawet wtedy, gdy automatyzuje przypadkowy efekt uboczny. Dlatego review nadal jest Twoją odpowiedzialnością. Czytasz diff, sprawdzasz asercje, patrzysz na fixture, uruchamiasz testy i dopiero wtedy uznajesz pracę za zakończoną.

Ta lekcja jest też dobrym momentem, żeby zauważyć zmianę w dynamice pracy. Im więcej projekt ma kontekstu, tym krótsze mogą być kolejne prompty. To nie dzieje się magicznie. To efekt wcześniejszych decyzji: planu testów, standardów kodu, fixture'ów, klientów API i procedur, które agent może rozpoznać.

## Artefakty WebM do review

Te krótkie klipy nie są osadzane w platformowym HTML przez obecny generator, ale zostają w folderze lekcji jako lekkie artefakty do przeglądu i ewentualnego użycia poza standardowym opisem:

- [Przejście intro do lekcji](media/l10-intro-transition.webm)
- [Plansza: struktura projektu](media/l10-project-structure.webm)
- [Plansza: workflow do skilla](media/l10-workflow-to-skill.webm)
- [Plansza: kontekst skraca prompt](media/l10-context-shorter-prompts.webm)

## Materiały z lekcji

- `api-test-plan.md` w folderze lekcji `l10`
- testy API w `l10/tests/api`
- klienci HTTP w `l10/httpclients`
- typy odpowiedzi w `l10/types`

## Źródła i materiały dodatkowe

- [Playwright, API testing](https://playwright.dev/docs/api-testing)
- [Playwright, Fixtures](https://playwright.dev/docs/test-fixtures)
- [Playwright, APIRequestContext](https://playwright.dev/docs/api/class-apirequestcontext)
- [OpenAPI Specification](https://spec.openapis.org/oas/latest.html)
- [OWASP Web Security Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
- [OWASP REST Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html)
