# Lekcja 4: Automatyzacja testów OpenAPI i Swagger UI

## Cel lekcji

Celem tej lekcji jest zamiana zadania z poprzedniego modułu w realne, utrzymywalne testy API.

Pracujemy na dwóch publicznych endpointach dokumentacyjnych:

```text
GET /v3/api-docs
GET /swagger-ui/index.html
```

Lekcja pokazuje dwa ważne patterny pracy z agentem:

- nie zaczynamy od implementacji, tylko od wymagań i analizy podejścia,
- formalizujemy plan w `implementation-plan.md`, zanim pozwolimy agentowi pisać kod.

## Materiały z lekcji

- [l4zadanierozwiazanie.srt](l4zadanierozwiazanie.srt)
- [implementation-plan.md](implementation-plan.md)
- [codex-podsumowanie-sesji.md](codex-podsumowanie-sesji.md)

## Co było punktem startowym?

Punktem startowym był folder `l4`, w którym mieliśmy już:

- testy `signin` i `signup`,
- wspólne asercje HTTP,
- konfigurację Playwright pod testy API,
- publiczny kontrakt OpenAPI w `api-docs.json`,
- zadanie z poprzedniej lekcji opisujące, co warto sprawdzać w `GET /v3/api-docs`.

Zamiast kopiować całe rozwiązanie albo zbyt dokładnie prowadzić agenta za rękę, w lekcji startujemy tylko od wymagań. To jest celowe: agent ma dostać wystarczający kontekst, ale nie gotową odpowiedź.

## Pattern 1: najpierw podejście, potem kod

W tej lekcji nie piszemy od razu:

```text
implement it
```

Najpierw prosimy agenta, żeby przeanalizował projekt i zaproponował najlepsze podejście.

To ma kilka zalet:

- agent musi przeczytać istniejący kod i strukturę projektu,
- agent sam odkrywa, jakie helpery już istnieją,
- możemy ocenić, czy jego pomysł jest sensowny, zanim zacznie edytować pliki,
- łatwiej wychwycić, czy proponuje zbyt dużą logikę bezpośrednio w teście.

To jest bardzo praktyczny pattern pracy z AI: najpierw rozmowa o rozwiązaniu, potem dopiero implementacja.

## Dlaczego publiczna dokumentacja też zasługuje na testy?

`GET /v3/api-docs` nie jest "biznesowym" endpointem w takim sensie jak `signin` czy `signup`, ale nadal ma dużą wartość testową.

Jeśli ten endpoint przestanie działać albo zacznie zwracać zły format:

- Swagger może przestać działać,
- integracje oparte o kontrakt mogą się posypać,
- zespół może stracić szybki wgląd w aktualne API,
- dokumentacja przestaje być wiarygodna.

W praktyce dokumentacja OpenAPI jest częścią kontraktu systemu. Dlatego warto ją potraktować jak coś, co również podlega automatycznej weryfikacji.

## Pattern 2: plan implementacji przed zmianą

Po pierwszej analizie prosimy agenta o sformalizowanie podejścia w pliku:

```text
implementation-plan.md
```

To jest pattern, który bardzo dobrze sprawdza się w pracy z agentami:

1. agent najpierw myśli nad rozwiązaniem,
2. zapisuje strukturę plików i odpowiedzialności,
3. człowiek reviewuje plan,
4. dopiero potem zlecamy implementację.

Dzięki temu łatwiej utrzymać kontrolę nad kodem i uniknąć sytuacji, w której agent od razu wytwarza działające, ale trudne do utrzymania rozwiązanie.

## Jakie testy powstały?

W tej lekcji powstały dwa osobne testy.

### `GET /v3/api-docs`

Test sprawdza:

- status `200`,
- JSON w `content-type`,
- możliwość sparsowania body,
- obecność pola `openapi`,
- obecność `info.title`,
- obecność kluczowych ścieżek publicznych,
- deklarację `bearerAuth` dla endpointów chronionych,
- brak `bearerAuth` dla endpointów publicznych.

To nie jest test całego dokumentu linia po linii. To świadomie dobrany zestaw asercji, który daje wysoką wartość przy relatywnie niskim koszcie utrzymania.

### `GET /swagger-ui/index.html`

To osobny smoke test, który sprawdza:

- status `200`,
- HTML w `content-type`.

Ważna decyzja z lekcji: nie uruchamiamy przeglądarki i nie robimy pełnego testu UI Swaggera. Sprawdzamy tylko, czy strona dokumentacji jest dostępna jako HTML. To wystarczy dla lekkiego smoke testu.

## Jakość struktury ma znaczenie

W pierwszym podejściu agent chciał upchnąć zbyt dużo logiki bezpośrednio w teście. To częsta sytuacja przy pracy z AI.

W review doprowadzamy do podziału na:

- czytanie dokumentu OpenAPI,
- asercje OpenAPI,
- jawne oczekiwania kontraktowe,
- krótki scenariusz testowy.

To jest ważne, bo testy API szybko stają się projektem samym w sobie. Jeśli wszystko zostanie w jednym pliku spec, kolejne lekcje będą coraz trudniejsze do rozwijania.

## Dlaczego to jest ważne?

Ta lekcja pokazuje, że agent nie musi być tylko "maszyną do generowania testów".

Może być użyty jako:

- partner do analizy rozwiązania,
- autor draftu planu implementacji,
- wykonawca po zatwierdzeniu planu,
- obiekt review, którego kod nadal czytamy i porządkujemy.

To jest dojrzały sposób pracy z AI. Szczególnie wtedy, gdy testujemy coś pozornie prostego, ale chcemy to zrobić w sposób, który będzie sensowny także za kilka kolejnych lekcji.

## Źródła

- [Playwright, API testing](https://playwright.dev/docs/api-testing)
- [Playwright, Fixtures](https://playwright.dev/docs/test-fixtures)
- [OpenAPI Specification](https://spec.openapis.org/oas/latest.html)
- [Swagger UI documentation](https://swagger.io/tools/swagger-ui/)
