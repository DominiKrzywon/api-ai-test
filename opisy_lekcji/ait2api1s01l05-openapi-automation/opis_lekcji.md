# Lekcja 5: Rozwiązanie zadania: testy OpenAPI i Swagger UI

![Lekcja 5 - Rozwiązanie zadania OpenAPI](images/l5-title.webp)

## O co naprawdę chodzi w tej lekcji?

Ta lekcja pokazuje, jak zamienić zadanie z poprzedniej lekcji w utrzymywalny kod testowy. To nie jest tylko rozwiązanie ćwiczenia. To przykład dojrzałego workflow z agentem: najpierw wymagania, potem analiza, później plan, implementacja i review.

Pracujemy na dwóch publicznych endpointach dokumentacyjnych:

```text
GET /v3/api-docs
GET /swagger-ui/index.html
```

Ich prostota jest pozorna. Dokumentacja API jest częścią kontraktu systemu. Jeśli przestaje działać, zespół traci możliwość szybkiego sprawdzania endpointów, generowania klientów, integrowania usług i rozmawiania o API na wspólnym języku. Dlatego nawet lekki test dokumentacji może mieć dużą wartość.

## Ścieżka AI: plan przed kodem

Najważniejszy wzorzec AI w tej lekcji to opóźnienie implementacji. Agent nie dostaje od razu polecenia "zrób testy". Najpierw ma przeanalizować repozytorium, sprawdzić istniejące helpery i zaproponować podejście.

![Startujemy od wymagań](images/l5-requirements.webp)

To zmienia dynamikę pracy. Zamiast oceniać dopiero gotowy diff, człowiek może ocenić kierunek zanim powstaną zmiany w kodzie. Jeżeli agent chce umieścić zbyt dużo logiki w pliku spec, pominąć istniejące asercje albo wymyślić nową strukturę, widać to już na etapie planu.

`implementation-plan.md` pełni rolę checkpointu. Nie jest dokumentem dla samej formalności. Jest miejscem, w którym agent pokazuje, jakie pliki chce zmienić, jak podzieli odpowiedzialności i jak zweryfikuje wynik. W pracy z agentami taki checkpoint jest bardzo praktyczny, bo przenosi review z końca procesu bliżej początku.

![Analiza rozwiązania przed implementacją](images/l5-analysis.webp)

![Plan implementacji przed zmianą](images/l5-plan.webp)

## Ścieżka API i Playwright: testowanie dokumentacji jako kontraktu

Test OpenAPI powinien być selektywny. Nie chcemy porównywać całego JSON-a, bo dokument kontraktu może zmieniać kolejność, opisy albo drobne metadane bez realnej regresji. Chcemy natomiast potwierdzić, że dokument jest dostępny, parsowalny i zawiera elementy, na których polega projekt.

![Zakres automatyzacji OpenAPI](images/l5-contract.webp)

Dobre asercje dla `GET /v3/api-docs` sprawdzają status, typ odpowiedzi, obecność pola `openapi`, informacje o API, kluczowe ścieżki i sensowną deklarację `bearerAuth` tam, gdzie endpointy są chronione. To daje wysoką wartość przy rozsądnym koszcie utrzymania.

Swagger UI wymaga innego podejścia. W tej lekcji nie testujemy działania całej aplikacji webowej Swaggera. Sprawdzamy tylko, że endpoint zwraca HTML i jest dostępny. To jest świadomy smoke test: lekki, szybki i wystarczający dla celu lekcji.

Finalna implementacja rozdziela odpowiedzialności: plik spec opisuje krótkie scenariusze, helpery zajmują się czytaniem i parsowaniem dokumentu OpenAPI, a asercje kontraktowe są nazwane tak, żeby było wiadomo, co chronią. To jest różnica między testem, który tylko działa, a testem, który da się rozwijać w kolejnych lekcjach. Krucha asercja mówi "cały dokument musi wyglądać dokładnie tak samo"; dobra asercja mówi "dokument musi nadal zawierać te elementy kontraktu, na których polega projekt".

## Jak przenieść ten wzorzec do własnego projektu?

Gdy testujesz dokumentację API, najpierw zdecyduj, które elementy kontraktu są naprawdę krytyczne. Nie buduj testu, który pęknie przy każdej kosmetycznej zmianie specyfikacji. Zbuduj test, który pęknie wtedy, gdy zespół rzeczywiście straci ważną informację o API.

W pracy z agentem użyj planu jako narzędzia kontroli. Poproś agenta o analizę istniejących testów i helperów, potem o plan, a dopiero później o implementację. Po wygenerowaniu kodu przeczytaj diff tak, jak czytałbyś kod junior developera: czy działa, czy pasuje do stylu projektu, czy jest prosty i czy nie zostawia trudnego długu.

![Review struktury testów](images/l5-review.webp)

![Podsumowanie workflow rozwiązania](images/l5-recap.webp)

## Kod startowy i rezultat lekcji

Rozpocznij w folderze [l4](https://github.com/AI-Testers-pl/ait2api1-api-ai/tree/master/l4), czyli na checkpointcie z testami `signin` i `signup`, ale bez rozwiązania zadania OpenAPI. Rezultat lekcji znajduje się w folderze [l5](https://github.com/AI-Testers-pl/ait2api1-api-ai/tree/master/l5): zawiera test kontraktu OpenAPI, smoke test Swagger UI oraz helpery wydzielone po review.

## Materiały z lekcji

- [Wideo na Vimeo](https://vimeo.com/1197106184)
- [implementation-plan.md](implementation-plan.md)
- [codex-podsumowanie-sesji.md](codex-podsumowanie-sesji.md)

## Źródła i materiały dodatkowe

- [Playwright, API testing](https://playwright.dev/docs/api-testing)
- [OpenAPI Specification](https://spec.openapis.org/oas/latest.html)
- [Swagger UI documentation](https://swagger.io/tools/swagger-ui/)
- [Martin Fowler, Patterns for Reducing Friction in AI-Assisted Development](https://martinfowler.com/articles/reduce-friction-ai/)
