# Lekcja 4: Instrukcje dla agenta i zadanie OpenAPI

![Lekcja 4 - tytuł](images/l4-title.webp)

## Dwie części tej lekcji

Lekcja składa się z dwóch wyraźnych części. Najpierw porządkujemy krótkie instrukcje projektowe w `AGENTS.md`, żeby agent wiedział, jak pracować w repozytorium. Następnie wykorzystujemy ten kontekst w zadaniu praktycznym dotyczącym publicznej dokumentacji OpenAPI i Swagger UI. Pierwsza część przygotowuje sposób pracy; druga definiuje rezultat do samodzielnego wykonania.

## Dlaczego to zadanie jest ważne?

To jest lekcja zadaniowa, ale jej sens nie sprowadza się do "napisz dwa testy". Chodzi o przećwiczenie pracy z agentem w sytuacji, w której zakres jest prosty technicznie, ale ważny procesowo. Zanim agent zacznie pisać kod, musi dostać zasady projektu, zrozumieć istniejącą strukturę i sprawdzić realny kontrakt API.

Zadanie dotyczy publicznej dokumentacji API:

```text
GET /v3/api-docs
GET /swagger-ui/index.html
```

Te endpointy nie wymagają JWT i nie tworzą danych, więc są dobrym materiałem na pierwszą samodzielną pracę z agentem. Jednocześnie uczą ważnej rzeczy: dokumentacja API też jest elementem kontraktu systemu. Jeżeli OpenAPI albo Swagger UI przestaną działać, zespół traci narzędzia do integracji, eksploracji i komunikacji.

## Jak myśleć przed implementacją?

Najpierw warto odróżnić test kontraktu od testu "wszystkiego". Nie chcemy porównywać całego dokumentu OpenAPI linia po linii, bo taki test będzie kruchy i kosztowny w utrzymaniu. Chcemy sprawdzić kilka rzeczy, które naprawdę mówią, że dokumentacja działa: status, format JSON, obecność wersji OpenAPI, informacje o API, kluczowe ścieżki i sensowną deklarację security.

Swagger UI ma inny cel. Tutaj wystarczy lekki smoke test, który potwierdza, że strona dokumentacji jest dostępna jako HTML. Nie potrzebujemy pełnego testu UI w przeglądarce, bo celem zadania nie jest testowanie interfejsu Swaggera.

![Endpointy zadania](images/l4-openapi.webp)

## Jak prowadzić agenta?

Najgorszy prompt do tego zadania brzmi mniej więcej: "napisz testy OpenAPI". Taki prompt zachęca agenta do szybkiej implementacji bez zrozumienia lokalnego stylu projektu.

Lepszy workflow zaczyna się od instrukcji projektowych. Pliki takie jak `AGENTS.md` i `CLAUDE.md` działają jak krótka pamięć projektu dla agentów kodujących. Nie powinny być długimi manifestami. Powinny zawierać zasady, które naprawdę wpływają na codzienną pracę: jak uruchamiać testy, czego nie ruszać, jak organizować pliki i jakie są oczekiwania wobec review.

![AGENTS.md jako krótka instrukcja pracy](images/l4-agents.webp)

![Zasady, które naprawdę wpływają na pracę](images/l4-rules.webp)

![Krótka instrukcja zamiast długiego manifestu](images/l4-short-instructions.webp)

W tym zadaniu agent powinien najpierw przeczytać projekt, sprawdzić istniejące testy, obejrzeć `api-docs.json`, wykonać prostą eksplorację przez `curl` i dopiero potem zaproponować plan. Implementacja jest ostatnim krokiem, nie pierwszym.

![Workflow zadania dla kursanta](images/l4-assignment-workflow.webp)

## Na co uważać w testach API?

Największym ryzykiem jest zbyt ambitny test. Test OpenAPI nie powinien udawać walidatora całej specyfikacji, jeśli celem jest szybka regresja dokumentacji. Powinien potwierdzać te elementy, które są ważne dla projektu i prawdopodobnie zepsułyby realną pracę zespołu.

Drugim ryzykiem jest brak review. Nawet jeśli agent napisze działający test, człowiek powinien sprawdzić, czy test pasuje do stylu projektu, czy nie dubluje helperów, czy nazwy są czytelne i czy asercje nie są przypadkowe.

![Review rozwiązania przed akceptacją](images/l4-review.webp)

Rozwiązanie jest wystarczająco dobre, gdy test OpenAPI sprawdza najważniejsze sygnały kontraktu: status, JSON, możliwość parsowania, wersję OpenAPI, podstawowe informacje o API, kilka kluczowych ścieżek i sensowną deklarację autoryzacji. Swagger UI wystarczy potraktować jako smoke test dostępności HTML. Zbyt mocnym rozwiązaniem byłoby snapshotowanie całej specyfikacji albo sprawdzanie każdego pola dokumentu tylko dlatego, że agent potrafi to wygenerować.

Szczegółowy opis zadania znajduje się w [ZADANIE.md](ZADANIE.md). Potraktuj go jako instrukcję pracy, a nie tylko listę endpointów.

## Kod startowy i rezultat lekcji

Zadanie wykonuj w folderze [l4](https://github.com/AI-Testers-pl/ait2api1-api-ai/tree/master/l4), który jest rezultatem poprzedniej lekcji. Ta lekcja nie publikuje gotowego rozwiązania w tym samym checkpointcie. Referencyjny rezultat powstaje w Lekcji 5 i znajduje się w folderze [l5](https://github.com/AI-Testers-pl/ait2api1-api-ai/tree/master/l5); najlepiej otworzyć go dopiero po własnej próbie rozwiązania zadania.

## Materiały z lekcji

- [Wideo na Vimeo](https://vimeo.com/1190946196)
- [ZADANIE.md](ZADANIE.md)

## Źródła i materiały dodatkowe

- [AGENTS.md, simple open format for guiding coding agents](https://agents.md/)
- [CLAUDE.md, Claude Code best practices](https://code.claude.com/docs/en/best-practices#write-an-effective-claude-md)
- [OpenAPI Specification](https://spec.openapis.org/oas/latest.html)
- [Swagger UI documentation](https://swagger.io/tools/swagger-ui/)
- [jq Manual](https://jqlang.github.io/jq/manual/)
