# Lekcja 4: Instrukcje dla agenta i zadanie OpenAPI

![Lekcja 4 — tytuł](images/l4-title.png)

## Cel lekcji

Celem tej lekcji jest zapisanie najważniejszych patternów pracy z agentem w plikach instrukcji projektowych oraz przygotowanie zadania do samodzielnego wykonania.

W tej lekcji nie dodajemy kolejnego endpointa razem z agentem krok po kroku. Zatrzymujemy się na chwilę i porządkujemy sposób pracy:

- zapisujemy reguły dla agentów w `AGENTS.md`,
- dodajemy `CLAUDE.md`, który odwołuje się do `AGENTS.md`,
- przypominamy, że każdy folder lekcji jest osobnym projektem,
- przygotowujemy zadanie dla kursantów na publicznej dokumentacji OpenAPI,
- podkreślamy, że kod wygenerowany przez AI nadal trzeba czytać i reviewować.

## Materiały z lekcji

- [ZADANIE.md](ZADANIE.md)

## Co było punktem startowym?

Punktem startowym był folder `l4`.

Na tym etapie projekt miał już kilka powtarzalnych wzorców:

- testy API w Playwright,
- klienta HTTP,
- wspólne asercje,
- konfigurację przez `.env`,
- generator danych dla rejestracji,
- układ testów według kodów odpowiedzi,
- komentarze `given`, `when`, `then`.

Agent zaczął już te wzorce rozpoznawać, ale lekcja pokazuje, że warto zapisać je jawnie. Dzięki temu kolejna sesja agenta nie musi zgadywać, jakie reguły obowiązują w projekcie.

## Po co nam `AGENTS.md`?

![AGENTS.md jako krótka instrukcja pracy](images/l4-agents.png)

`AGENTS.md` to plik z instrukcjami dla agentów programistycznych.

Można o nim myśleć jak o README dla AI: nie opisuje aplikacji dla człowieka, tylko mówi agentowi, jak ma pracować w repozytorium.

W tej lekcji zapisujemy krótkie reguły:

![Reguły, które warto zapisać](images/l4-rules.png)

```text
- always run newly created tests to make sure they pass
- once you confirmed that new tests passed run the whole suite to avoid regressions
- order tests by response code ascending (200 -> 400 -> 401 -> 404)
- use given (test setup), when (tested action), then (assertions)
```

To są konkretne, praktyczne instrukcje. Nie próbujemy opisać całego projektu od nowa. Zapisujemy tylko te rzeczy, które agent powinien stosować regularnie.

## Dlaczego krótko?

![Krótkie instrukcje projektowe](images/l4-short-instructions.png)

W lekcji pojawia się ważna zasada: `AGENTS.md` powinien być krótki i utrzymywany świadomie.

Długi plik instrukcji może wyglądać profesjonalnie, ale w praktyce często pogarsza sytuację:

- zajmuje więcej kontekstu,
- zawiera nieaktualne reguły,
- łatwiej w nim o sprzeczności,
- agent może gorzej stosować najważniejsze zasady.

Lepszy pattern to dopisywanie reguł stopniowo, kiedy faktycznie widzimy powtarzalny problem albo powtarzalny styl pracy.

## Po co `CLAUDE.md`?

Różne narzędzia agentowe używają różnych plików instrukcji.

Claude Code standardowo czyta `CLAUDE.md`, a nie `AGENTS.md`. Dlatego w projekcie dodajemy bardzo krótki `CLAUDE.md`:

```text
@AGENTS.md
```

Taki zapis mówi Claude Code, żeby zaimportował instrukcje z `AGENTS.md`. Dzięki temu nie duplikujemy tych samych reguł w dwóch miejscach.

To jest szczególnie przydatne, gdy w zespole używane są różne narzędzia: Codex, Claude Code, Cursor, Copilot albo inne agenty.

## Człowiek nadal odpowiada za kod

![Review kodu wygenerowanego przez agenta](images/l4-review.png)

W tej lekcji mocno podkreślamy review.

Agent może wygenerować kod, ale to człowiek bierze odpowiedzialność za każdą linię, która trafia do projektu. Dlatego po implementacji warto:

- przeczytać diff,
- sprawdzić nazwy,
- sprawdzić strukturę,
- uruchomić testy,
- poprosić agenta o review,
- samodzielnie ocenić, czy wynik ma sens.

Komenda review w narzędziach agentowych jest w praktyce opakowaniem prompta. Jeśli konkretne narzędzie nie ma osobnej komendy review, można po prostu napisać prompt z prośbą o analizę aktualnego diffu.

## Zadanie z OpenAPI

![Workflow zadania dla kursanta](images/l4-assignment-workflow.png)

Zadanie dla kursantów jest opisane osobno:

[ZADANIE.md](ZADANIE.md)

W skrócie: chodzi o napisanie testów API dla publicznej dokumentacji OpenAPI:

![Endpointy zadania](images/l4-openapi.png)

```text
GET /v3/api-docs
GET /swagger-ui/index.html
```

To jest dobre zadanie na koniec dnia, bo:

- używa `GET`, a wcześniejsze testy dotyczyły głównie `POST`,
- endpointy są publiczne,
- nie wymaga JWT,
- wymaga podstawowego parsowania JSON-a,
- pozwala przećwiczyć pracę z dużą odpowiedzią przez `curl` i `jq`,
- zostawia zakres techniczny prosty, żeby głównym celem była praca z agentem,
- zachęca do użycia agenta jako partnera: najpierw rozmowa, potem eksploracja, implementacja i review.

Szczegóły wymagań, sugerowany workflow z agentem oraz eksploracja przez `curl` / `jq` znajdują się w [ZADANIE.md](ZADANIE.md).

## Źródła

- [AGENTS.md, simple open format for guiding coding agents](https://agents.md/)
- [CLAUDE.md, Claude Code best practices](https://code.claude.com/docs/en/best-practices#write-an-effective-claude-md)
- [jq Manual](https://jqlang.github.io/jq/manual/)
