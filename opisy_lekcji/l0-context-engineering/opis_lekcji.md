# Lekcja 0: Context engineering

![Lekcja 0 — tytuł](images/l0-title.png)

## Cel lekcji

Celem tej lekcji jest przygotowanie projektu API tak, żeby agent AI miał warunki do skutecznej pracy. Zanim zaczniemy generować testy, najpierw dostarczamy agentowi najważniejszy kontekst:

- opis projektu w `README.md`,
- dokumentację API w `api-docs.json`,
- informacje o publicznym środowisku testowym,
- informacje o Swaggerze,
- informacje o niestandardowej strukturze folderów,
- możliwość sprawdzenia endpointu przez `curl`.

To nie jest jeszcze lekcja o pisaniu testów. To lekcja o przygotowaniu gruntu pod dobrą pracę z agentem.

## Materiały z lekcji

- [transkrypcja-video.srt](transkrypcja-video.srt)
- [chatgpt-prompt.txt](chatgpt-prompt.txt)

## Czym jest context engineering?

![Concept — context engineering](images/l0-concept.png)

Context engineering to świadome przygotowanie informacji, narzędzi i ograniczeń, które agent AI dostaje przed wykonaniem zadania.

W praktyce oznacza to tworzenie warunków, w których agent może odnieść sukces. Agent nie powinien zgadywać:

- czym jest projekt,
- gdzie jest dokumentacja,
- jaka aplikacja jest testowana,
- skąd wziąć kontrakt API,
- dlaczego struktura katalogów wygląda nietypowo,
- jak samodzielnie sprawdzić endpoint.

Dobry kontekst zmniejsza liczbę halucynacji, ogranicza przypadkowe decyzje i zwiększa szanse, że wygenerowany kod będzie zgodny z projektem.

## Co robimy w tej lekcji?

![Checklist — zadania lekcji](images/l0-checklist.png)

W tej lekcji wykonujemy trzy rzeczy.

1. Dodajemy dokumentację API do projektu

   Dokumentacja trafia do pliku `api-docs.json`. Dzięki temu agent może czytać kontrakt API lokalnie, bez zgadywania endpointów, payloadów i kodów odpowiedzi.

2. Tworzymy krótki `README.md`

   README opisuje tylko najważniejsze fakty:

   - projekt jest przeznaczony dla kursantów,
   - struktura katalogów jest niestandardowa,
   - każdy folder lekcji, np. `l1`, `l2`, `l3`, jest traktowany jako osobny projekt,
   - przy kolejnym zadaniu poprzedni folder jest kopiowany jako punkt startowy,
   - testujemy publiczną aplikację `https://awesome.byst.re`,
   - backend znajduje się jeden katalog wyżej w `test-secure-backend`,
   - Swagger jest publicznie dostępny,
   - dokumentacja API jest w `api-docs.json`.

3. Sprawdzamy, czy agent może użyć `curl`

   ![curl — narzędzie agenta](images/l0-terminal.png)

   Dla testera narzędziem do eksploracji API może być Postman, Bruno albo Insomnia. Dla agenta najprostszym i bardzo skutecznym narzędziem jest `curl`, bo agent może uruchomić go bezpośrednio w terminalu.

   W tej lekcji prosimy agenta, żeby sprawdził endpoint logowania i dopisał do README przykład użycia `curl`.

## Dlaczego to jest ważne?

![Porównanie — bez kontekstu vs z kontekstem](images/l0-comparison.png)

Pisanie testów API bez kontekstu prowadzi do zgadywania. Agent może wtedy:

- użyć nieistniejącego endpointu,
- założyć zły format requestu,
- oczekiwać niewłaściwego kodu odpowiedzi,
- pomieszać strukturę folderów,
- dopisać zbyt ogólny albo marketingowy README,
- tworzyć testy niezgodne z dokumentacją.

Context engineering przenosi część pracy z poziomu "poprawiajmy błędy po agencie" na poziom "dajmy agentowi warunki, żeby od razu pracował lepiej".

W projektach API szczególnie ważne są:

- aktualna dokumentacja,
- przykłady requestów,
- możliwość uruchomienia zapytań z terminala,
- jasne informacje o środowisku,
- opis nietypowych decyzji projektowych.

## Prompt użyty do wygenerowania README

![Anatomia promptu](images/l0-prompt.png)

Prompt z tej lekcji znajduje się w pliku:

[chatgpt-prompt.txt](chatgpt-prompt.txt)

Najważniejsza idea promptu: nie prosimy AI o kreatywne wymyślanie dokumentacji. Podajemy konkretne fakty, które mają znaleźć się w README, i prosimy o krótką wersję po angielsku.

To jest dobra praktyka: im bardziej konkretny kontekst i im mniej miejsca na dopowiadanie, tym bardziej przewidywalny wynik.

## Źródła

![Podsumowanie lekcji](images/l0-recap.png)

- [LangChain, Context engineering in agents](https://docs.langchain.com/oss/python/langchain/context-engineering)
- [Microsoft, Multi-agent Reference Architecture, Context Engineering](https://microsoft.github.io/multi-agent-reference-architecture/docs/context-engineering/Context-Engineering.html)
- [Anthropic, Prompt engineering overview](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview)
- [Anthropic, Claude best practices](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/claude-4-best-practices)
- [OpenAPI Specification](https://spec.openapis.org/oas/latest.html)
- [Swagger, What is OpenAPI?](https://swagger.io/docs/specification/v3_0/about/)
- [curl documentation](https://curl.se/docs/)
