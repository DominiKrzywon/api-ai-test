# Lekcja 11: Wysokopoziomowy plan testów API

## Cel lekcji

Celem lekcji jest pokazanie, jak stworzyć plan testów API, który pomaga w pracy, a nie staje się kolejnym długim dokumentem do omijania.

W tej lekcji najważniejsze jest przejście od listy endpointów do planu wykonania:

- co można robić równolegle,
- co wymaga wspólnych przygotowań,
- które decyzje blokują dalszą pracę,
- które szczegóły powinny zostać w archiwum, a nie w głównym planie.

## Materiały z lekcji

- [codex-podsumowanie-sesji.md](codex-podsumowanie-sesji.md)
- [ZADANIE.md](ZADANIE.md)
- [api-test-plan.md](../../l11/api-test-plan.md)
- [api-test-plan-history.md](../../l11/api-test-plan-history.md)

## Co było punktem startowym?

Punktem startowym był folder `l10` z rosnącym planem testów API.

Plan zawierał już dużo wartościowych informacji:

- aktualny stan pokrycia endpointów,
- notatki z eksploracji,
- wiedzę z backendu,
- kolejność dalszej automatyzacji,
- zależności między produktami, koszykiem, zamówieniami, emailem, ruchem HTTP i endpointami Ollama.

Problem polegał na tym, że dokument zaczął być zbyt długi i zbyt szczegółowy. Trudno było szybko odpowiedzieć na podstawowe pytanie:

```text
co robimy teraz i jak dzielimy pracę?
```

## Pattern / główna idea z lekcji

Główna idea:

```text
aktywny plan powinien prowadzić pracę, a nie archiwizować wszystko
```

Dobre rozdzielenie wygląda tak:

- krótki plan roboczy: decyzje, kolejność, blokery, podział pracy,
- osobny plik historyczny: szczegółowe notatki, walidacje, stare eksploracje,
- kod i testy: właściwe źródło prawdy o zaimplementowanym pokryciu.

W tej lekcji finalny plan został uproszczony do dwóch głównych strumieni:

- Thread A: endpointy niewymagające admina,
- Thread B: endpointy wymagające admina.

Do tego dodano krótką listę rzeczy zablokowanych oraz decyzji, które trzeba podjąć wcześnie.

## Co zmienia się w projekcie?

W trakcie pracy plan został uproszczony w `l10`, a finalny stan został przeniesiony do `l11` jako kolejny checkpoint lekcji.

- `l11/api-test-plan.md` stał się krótkim planem roboczym,
- `l11/api-test-plan-history.md` przejął historię walidacji i notatki eksploracyjne.

Aktywny plan zawiera teraz:

- aktualny baseline,
- podział na dwa wątki pracy,
- listę blockerów,
- wspólne decyzje,
- kolejność dostarczania,
- najważniejsze zasady testów,
- zwięzłą mapę zależności.

Usunięto z głównego planu elementy, które przeszkadzały w szybkim czytaniu:

- dużą macierz endpointów,
- rozbudowaną tabelę workstreamów,
- historyczne notatki eksploracyjne,
- stare logi walidacji.

## Dlaczego to jest ważne?

W pracy z Codexem łatwo wygenerować zbyt dużo struktury. Model potrafi stworzyć szczegółową tabelę, długi plan i pełne uzasadnienia, ale to nie zawsze pomaga człowiekowi.

Plan testów powinien odpowiadać na pytania operacyjne:

- od czego zaczynamy,
- co może robić druga osoba albo drugi agent,
- co jest zablokowane,
- jaka decyzja odblokuje kolejne testy,
- kiedy uruchamiamy pełny suite.

Jeśli dokument wymaga kilku minut na znalezienie następnego kroku, to przestaje pełnić funkcję planu. Wtedy warto zastosować podejście removal-first: usuwać, przenosić do archiwum i zostawiać tylko to, co steruje pracą.

## Źródła

- [Playwright, API testing](https://playwright.dev/docs/api-testing)
- [Playwright, Test fixtures](https://playwright.dev/docs/test-fixtures)
- [OpenAPI Specification](https://spec.openapis.org/oas/latest.html)
- [Atlassian, Work breakdown structure](https://www.atlassian.com/work-management/project-management/work-breakdown-structure)
