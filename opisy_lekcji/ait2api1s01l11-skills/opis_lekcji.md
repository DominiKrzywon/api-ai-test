# Lekcja 11: Skille

![Lekcja 11 - Skille](images/l11-title.webp)

## Kod startowy i rezultat

- **Zacznij od:** [`l9`](https://github.com/AI-Testers-pl/ait2api1-api-ai/tree/master/l9) - rozwiązania poprzedniego zadania.
- **Rezultat pracy ze skillem:** [`l10`](https://github.com/AI-Testers-pl/ait2api1-api-ai/tree/master/l10) oraz repozytoryjny [`API testing skill`](https://github.com/AI-Testers-pl/ait2api1-api-ai/blob/master/.codex/skills/api-testing-skill/SKILL.md).

## O co naprawdę chodzi w tej lekcji?

Ta lekcja jest o przejściu od jednorazowego promptu do powtarzalnego sposobu pracy. W poprzednich lekcjach coraz częściej pojawiał się ten sam rytm: sprawdź plan testów, przeczytaj kontrakt API, obejrzyj istniejące testy, zrób eksplorację endpointu, dopiero potem pisz automatyzację i aktualizuj dokumentację. Skill pozwala zamienić taki rytm w trwały kontekst dla agenta.

Skill nie jest magicznym przyciskiem, który zastępuje myślenie. To raczej uporządkowany pakiet instrukcji, plików referencyjnych i reguł pracy, który agent może załadować wtedy, gdy wykonuje określony typ zadania. Dzięki temu nie musisz za każdym razem od nowa pisać całej procedury. Wystarczy krótszy prompt, bo większa część oczekiwań jest już zapisana w projekcie.

![Procedura staje się skillem](images/l11-procedure-to-skill.webp)

Najważniejsza decyzja brzmi: kiedy w ogóle warto tworzyć skill? Odpowiedź jest prosta: wtedy, gdy widzisz powtarzalny workflow. Jeżeli raz prosisz agenta o pomoc w nietypowym zadaniu, zwykły prompt wystarczy. Jeżeli po raz kolejny prosisz go o ten sam typ eksploracji, ten sam styl testów, te same komendy walidacyjne i ten sam format raportowania, warto przenieść te oczekiwania do `SKILL.md`.

## Ścieżka AI: skill jako pamięć procesu

W lekcji powstaje repozytoryjny skill do testów API. Jego zadaniem nie jest napisanie jednego konkretnego testu. Jego zadaniem jest pilnowanie procesu: najpierw eksploracja, potem plan, potem implementacja, potem testy i review. To ważne, bo w pracy z agentami największe ryzyko często nie polega na składni kodu, tylko na tym, że agent zaczyna zbyt szybko i automatyzuje założenie, którego jeszcze nie sprawdził.

![Skill utworzony lokalnie w repozytorium](images/l11-skill-creator-repo-local.webp)

Dobry skill opisuje nie tylko "co zrobić", ale też "kiedy zwolnić". W naszym przypadku oznacza to wymóg eksploracyjnych wywołań `curl` przed pisaniem testów regresyjnych. Agent ma najpierw zobaczyć realną odpowiedź API, porównać ją z dokumentacją i dopiero wtedy zdecydować, co jest stabilnym kontraktem, a co jest tylko obserwacją albo potencjalnym bugiem.

![Skill wstrzykuje kontekst](images/l11-skill-injects-context.webp)

To zmienia sposób promptowania. Zamiast pisać długi prompt za każdym razem, możesz odwołać się do skilla i dopisać tylko cel bieżącej pracy. Krótka komenda uruchamia dłuższy standard: przeczytaj plan, sprawdź OpenAPI, zbadaj endpoint, zapisz findings, dodaj minimalne testy, uruchom je i zrób review diffu.

Warto jednak pamiętać, że skill nadal jest kodem procesu. Trzeba go czytać, poprawiać i wersjonować. Jeśli pierwsza wersja nie wymusza eksploracji albo nie pasuje do stylu projektu, nie traktujemy tego jak porażki. Traktujemy to jak normalną iterację.

![Skill też iterujemy](images/l11-iterate-on-skill.webp)

## Ścieżka API i Playwright: eksploracja przed regresją

Od strony testów API ta lekcja utrwala zasadę, która przewijała się przez poprzednie filmy: test regresyjny powinien blokować sprawdzone zachowanie, a nie pierwsze wrażenie agenta. Dlatego skill dla tego repozytorium prowadzi Codex przez kilka etapów zanim powstanie nowy spec Playwrighta.

Najpierw agent ma znaleźć aktywny folder lekcji i przeczytać `api-test-plan.md`. Potem ma sprawdzić odpowiedni endpoint w `api-docs.json` oraz obejrzeć pobliski kod backendu, jeżeli jest dostępny. Dopiero po tym wykonuje eksploracyjne zapytania do działającej aplikacji. W planie testów zapisuje obserwacje: statusy, kształt odpowiedzi, stabilne pola, dynamiczne wartości i rozbieżności między dokumentacją a rzeczywistością.

Dopiero taki materiał jest podstawą do automatyzacji. Test Playwrighta powinien wtedy sprawdzać kontrakt, który ma sens: status, nagłówki, kluczowe pola odpowiedzi, strukturę danych dynamicznych i najważniejsze ścieżki negatywne. Jeśli zachowanie wygląda jak bug albo nie jest uzgodnione, lepiej zapisać finding w planie niż utrwalić przypadkowy stan backendu jako "oczekiwany" wynik.

## Jak przenieść ten wzorzec do własnego projektu?

Najpierw znajdź proces, który naprawdę się powtarza. Nie zaczynaj od pytania "jaki skill mogę stworzyć?", tylko od obserwacji: które instrukcje wpisujesz agentowi po raz kolejny, które checklisty wracają w review i które pliki agent zawsze powinien przeczytać przed pracą.

Potem zapisz minimalny skill. Nie musi być perfekcyjny. Ważne, żeby zawierał jasny opis aktywacji, kroki workflow, pliki referencyjne, wymagane komendy i kryteria walidacji. Jeżeli skill dotyczy testów API, powinien też rozdzielać eksplorację od regresji. Eksploracja służy do poznania zachowania. Regresja służy do pilnowania uzgodnionego kontraktu.

Najlepszy efekt pojawia się po kilku iteracjach. Używasz skilla w realnym zadaniu, patrzysz na wynik, dopisujesz brakujące wymagania i próbujesz ponownie. Z czasem prompt staje się krótszy, bo projekt przejmuje część odpowiedzialności za kontekst.

![Skill jako powtarzalny workflow](images/l11-skill-summary.webp)

To jest najważniejszy transfer z tej lekcji: nie automatyzujemy myślenia. Automatyzujemy powtarzalny proces pracy, żeby więcej uwagi zostawić na decyzje testerskie, review i interpretację ryzyka.

Szczegółowe rozwinięcie tematu skilli znajdziesz w [dodatku o AI Testing Skills](dodatek-skille-ai.md). Ten tekst szerzej pokazuje, jak skills wpisują się w ewolucję od tool callingu, przez RAG i MCP, do repozytoryjnych playbooków dla agentów testowych.

## Materiały z lekcji

- [Dodatek: AI Testing Skills - ewolucja poza RAG i MCP](dodatek-skille-ai.md)
- skill repozytoryjny: `.codex/skills/api-testing-skill/SKILL.md`
- konfiguracja interfejsu skilla: `.codex/skills/api-testing-skill/agents/openai.yaml`
- plan testów API w folderze `l11`: `l11/api-test-plan.md`
- historia planu testów API: `l11/api-test-plan-history.md`
- przykładowe klienty HTTP w `l11/httpclients`
- typy odpowiedzi API w `l11/types`
- fixture zalogowanego użytkownika: `l11/fixtures/authenticated-user.ts`

## Źródła i materiały dodatkowe

- [Claude Docs, Skills overview](https://claude.com/docs/skills/overview)
- [Claude Code Docs, Agent Skills](https://docs.claude.com/en/docs/claude-code/skills)
- [OpenAI Codex, sample skill creator](https://github.com/openai/codex/blob/main/codex-rs/skills/src/assets/samples/skill-creator/SKILL.md)
- [Playwright, API testing](https://playwright.dev/docs/api-testing)
- [Playwright, Test fixtures](https://playwright.dev/docs/test-fixtures)
