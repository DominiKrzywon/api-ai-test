# Lekcja 1: Testy API dla endpointu signin

![Lekcja 1 — tytuł](images/l1-title.png)

## Cel lekcji

Celem tej lekcji jest użycie agenta Codex do przygotowania pierwszego zestawu testów API w projekcie Playwright.

Pracujemy na endpointcie logowania:

```text
POST /api/v1/users/signin
```

Lekcja pokazuje pełny przepływ pracy:

- instalację świeżego projektu Playwright w `l1`,
- uruchomienie startowych testów wygenerowanych przez Playwright,
- przygotowanie prompta w ChatGPT,
- wklejenie prompta do Codex,
- eksplorację endpointu przez `curl`,
- usunięcie startowych testów UI,
- wygenerowanie testów API,
- refaktory po krótkim review,
- uruchomienie testów,

## Materiały z lekcji

- [transkrypcja-video.srt](transkrypcja-video.srt)
- [chatgpt-prompt.txt](chatgpt-prompt.txt)
- [codex-podsumowanie-sesji.md](codex-podsumowanie-sesji.md)

## Co było punktem startowym?

Punktem startowym był folder `l1`, w którym najpierw instalujemy świeży projekt Playwright.

W lekcji przechodzimy przez standardowy setup:

- sprawdzenie wersji Node.js,
- instalację zależności,
- uruchomienie komendy inicjalizującej Playwright,
- wybór TypeScript,
- zostawienie testów w folderze `tests`,
- pominięcie GitHub Actions,
- opcjonalną instalację przeglądarek,
- uruchomienie startowych testów komendą `npx playwright test`.

Po takim setupie Playwright tworzy przykładowe testy UI. W tej lekcji traktujemy je jako kod startowy wygenerowany przez narzędzie, a nie jako docelowy zakres projektu. Dlatego później prosimy Codex, żeby usunął te testy i skupił się wyłącznie na testach API.

Po poprzedniej lekcji agent miał już kontekst:

- root `README.md` z opisem projektu,
- `api-docs.json` z dokumentacją API,
- informację o publicznej aplikacji `https://awesome.byst.re`,
- przykład użycia `curl` dla endpointu logowania.

Dzięki temu Codex nie musiał zgadywać endpointu ani struktury requestu. Mógł najpierw przeczytać dokumentację, a potem sprawdzić rzeczywiste zachowanie API.

## Prompt wygenerowany przez ChatGPT

![Prompt dla agenta](images/l1-prompt.png)

Najpierw został przygotowany prompt po angielsku dla Codex. Prompt powstał w ChatGPT na podstawie polskiego opisu zadania.

W promptcie znalazły się najważniejsze wymagania. To jest ważny element pracy z agentem: prompt nie mówi tylko "napisz testy", ale opisuje sposób pracy, kryteria jakości i oczekiwany wynik.

![Dyktowanie jako źródło prompta](images/l1-dictation.png)

W tej lekcji pojawia się też praktyczny motyw dyktowania polecenia. To nie jest tylko wygodna alternatywa dla klawiatury. Dyktowanie ma trzy konkretne zalety:

- jest szybsze niż ręczne pisanie,
- łatwiej pozwala przekazać bogatszy kontekst w jednej wypowiedzi,
- dobrze nadaje się do zebrania surowych wymagań, które LLM może potem uporządkować.

Przy mówieniu naturalnie dokładamy więcej niuansów: cel zadania, priorytety, ograniczenia, kolejność kroków, oczekiwany poziom jakości i rzeczy, których agent ma unikać. To wszystko zwiększa szansę, że agent nie zacznie zgadywać architektury ani zachowania endpointu.

Jednocześnie na początku trzeba bardzo dbać o jakość takiej wypowiedzi. Agent bardzo często kopiuje strukturę prompta, kolejność kroków i standard precyzji bezpośrednio do implementacji. Jeżeli polecenie jest ogólne albo chaotyczne, podobny chaos łatwo pojawia się w wygenerowanym kodzie.

W praktyce LLM świetnie sprawdza się też jako warstwa pośrednia: z dyktowanego, czasem chaotycznego opisu potrafi wygenerować znacznie lepszy prompt dla agenta. Może uporządkować wymagania, doprecyzować rezultat, ustawić kolejność pracy i zamienić luźne oczekiwania w instrukcję operacyjną.

## Eksploracja przez curl

Codex najpierw sprawdził endpoint ręcznie przez `curl`. To jest istotny etap, bo testy automatyczne nie powinny powstawać wyłącznie na podstawie założeń. Agent powinien najpierw porównać dokumentację z realnym zachowaniem systemu.

Agent potwierdził:

- `200` dla poprawnych danych logowania,
- `400` dla danych niespełniających walidacji długości,
- `422` dla poprawnie zbudowanego requestu z niepoprawnymi danymi logowania,
- JSON jako format odpowiedzi,
- obecność nagłówków związanych z brakiem cache'owania.

Codex zauważył też, że niektóre nieobsługiwane kształty requestu mogą zwracać `401`, ale główne testy oparł na scenariuszach zgodnych z dokumentacją endpointu.

## Implementacja testów

![Struktura testów signin](images/l1-folder.png)

Wygenerowany kod został podzielony na kilka części:

- `httpclients/auth-client.ts` - klient HTTP dla endpointów auth,
- `support/config.ts` - dane konfiguracyjne i dane logowania,
- `support/assertions/http.ts` - wspólne asercje HTTP,
- `types/auth.ts` - typy TypeScript dla requestów i response'ów,
- `tests/api/users/signin.spec.ts` - testy endpointu signin,
- `playwright.config.ts` - konfiguracja Playwright pod testy API.

To jest lepsze niż wrzucenie wszystkiego do jednego pliku, bo projekt ma być rozwijany w kolejnych lekcjach.

## Review i refaktory

Po pierwszej wersji kodu wykonano małe review razem z agentem.

Wprowadzone poprawki:

- `AuthClient` został inicjalizowany w `beforeEach`,
- klient HTTP został przeniesiony do folderu `httpclients`,
- kod pomocniczy został przeniesiony do folderu `support` na poziomie projektu lekcji.

To pokazuje ważną praktykę: z agentem warto pracować iteracyjnie. Pierwszy wynik może być dobry, ale często da się go szybko uporządkować przez krótkie, konkretne uwagi.

Tutaj lepiej pasuje analogia do few-shot promptingu. Po review zostaje w projekcie kod, który ma być czytelny, uporządkowany i rozszerzalny. Ten kod staje się później kontekstem dla kolejnych agentów. Jeżeli pierwsze testy są byle jakie, agent w następnych zadaniach będzie je traktował jak przykład do naśladowania. Jeżeli natomiast pierwsza struktura jest mocna, reviewed i sensownie podzielona, to działa jak zestaw dobrych przykładów wejściowych dla dalszej pracy.

## Dodatkowy wniosek z lekcji

Warto zapamiętać jeszcze jedną rzecz:

- dyktowanie przyspiesza pracę, ale wymaga precyzji,
- dyktowanie pozwala łatwiej przekazać bogatszy kontekst niż krótka, pisana komenda,
- LLM może uporządkować surowe wymagania i wygenerować z nich lepszy prompt dla agenta,
- agent często kopiuje standard prompta do kodu,
- na początku szczególnie warto pilnować jakości instrukcji,
- reviewed kod z pierwszej iteracji staje się przykładem dla kolejnych agentów.

## Materiały dodatkowe

- [Playwright, API testing](https://playwright.dev/docs/api-testing)
- [OpenAI Academy: Prompting fundamentals](https://openai.com/academy/prompting/)
- [OpenAI Academy: Using voice](https://academy.openai.com/public/clubs/work-users-ynjqu/resources/using-voice)
- [OpenAI Help: How do I create a good prompt for an AI model?](https://help.openai.com/en/articles/4936848-how-do-i-create-a-good-prompt)
- [OpenAI Help: Prompt management in Playground](https://help.openai.com/en/articles/9824968)
