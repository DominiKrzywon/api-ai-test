# Lekcja 1: Testy API dla endpointu signin

![Lekcja 1 - tytuł](images/l1-title.webp)

## O co naprawdę chodzi w tej lekcji?

Pierwszy test API w projekcie jest ważniejszy, niż może się wydawać. Nie sprawdzamy tutaj tylko endpointu logowania. Ustalamy pierwszy przykład stylu pracy: jak eksplorujemy API, jak opisujemy wymagania agentowi, jak organizujemy test i jak oceniamy wygenerowany kod.

Endpoint `signin` jest dobrym punktem startowym, bo ma wyraźny kontrakt i natychmiast pokazuje, czy test jest czymś więcej niż sprawdzeniem statusu HTTP. Poprawne logowanie powinno zwrócić token i dane, które mają znaczenie dla dalszych lekcji. Błędne logowanie powinno zachować się przewidywalnie. Jeżeli pierwszy test jasno pokazuje te różnice, cały projekt zyskuje mocny wzorzec.

## Ścieżka AI: z surowej intencji do dobrego prompta

W tej lekcji ważny jest sposób przygotowania instrukcji dla agenta. Surowa intencja człowieka często jest chaotyczna: wiemy, że chcemy testy logowania, mamy kilka obserwacji, pamiętamy coś o statusach i body odpowiedzi. To jeszcze nie jest dobry prompt implementacyjny.

AI może pomóc w uporządkowaniu takiego materiału. Model może zamienić notatki albo dyktowany opis w prompt, który zawiera kontekst projektu, zakres testu, oczekiwane przypadki i informację, że agent powinien najpierw rozejrzeć się po repozytorium. To nie zwalnia z review. Wręcz przeciwnie: prompt wygenerowany przez AI powinien zostać przeczytany tak samo uważnie jak kod wygenerowany przez AI.

![Prompt dla agenta](images/l1-prompt.webp)

Warto zauważyć, że jakość pierwszej instrukcji wpływa na kolejne lekcje. Agent często buduje nowe rozwiązania na podstawie istniejących testów. Jeżeli pierwszy test jest czytelny, dobrze nazwany i reviewed, staje się pozytywnym przykładem. Jeżeli jest przypadkowy, agent będzie później powielał przypadkowość.

![Dyktowanie jako źródło prompta](images/l1-dictation.webp)

## Ścieżka API i Playwright: pierwszy kontrakt testowy

Test logowania nie powinien kończyć się na `expect(response.status()).toBe(200)`. Status mówi tylko, że serwer zaakceptował request. Dla testu API ważniejsze jest to, czy odpowiedź ma strukturę, której naprawdę potrzebuje klient aplikacji.

Przy `signin` interesuje nas przede wszystkim token i dane identyfikujące użytkownika. To one będą później używane przy endpointach chronionych. Test powinien więc potwierdzać stabilne pola kontraktu, a nie każdy przypadkowy detal odpowiedzi. Ta różnica jest kluczowa: dobry test kontraktu chroni zachowanie, ale nie przywiązuje projektu do nieistotnych szczegółów implementacyjnych.

W praktyce stabilną asercją będzie na przykład sprawdzenie, że odpowiedź zawiera token w oczekiwanym polu, że token jest niepustym stringiem i że dane użytkownika odpowiadają użytkownikowi użytemu do logowania. Mniej wartościowe byłoby przywiązywanie testu do każdego pola technicznego, kolejności pól w JSON albo dokładnego tekstu komunikatu, jeśli nie jest on częścią kontraktu dla klienta. Dla negatywnego logowania warto potwierdzić, że API odrzuca błędne dane i zwraca przewidywalny status, bo ten scenariusz chroni granicę autoryzacji.

Eksploracja przez `curl` jest tutaj bardzo praktyczna. Zanim agent napisze test w Playwright, warto zobaczyć realną odpowiedź API. Dzięki temu prompt i późniejsze asercje opierają się na faktach, a nie na domyśle.

![Struktura testów signin](images/l1-folder.webp)

## Jak przenieść ten wzorzec do własnego projektu?

Zacznij pierwszy test API od endpointu, który ma jasne znaczenie biznesowe i stabilny kontrakt. Zanim poprosisz agenta o implementację, sprawdź endpoint ręcznie albo poproś agenta o eksplorację. Potem poproś o test, który potwierdza najważniejsze elementy odpowiedzi, a nie tylko status.

Po wygenerowaniu kodu zrób review pod kątem stylu, nazw i struktury. Pierwszy test będzie później przykładem dla kolejnych testów. To jest moment, w którym warto być bardziej wymagającym niż zwykle, bo ten wzorzec zacznie się rozlewać po projekcie.

## Kod startowy i rezultat lekcji

Rozpocznij w folderze [l1](https://github.com/AI-Testers-pl/ait2api1-api-ai/tree/master/l1). To celowo minimalny projekt startowy. Rezultat lekcji znajduje się w folderze [l2](https://github.com/AI-Testers-pl/ait2api1-api-ai/tree/master/l2): zawiera testy `signin`, klienta HTTP, konfigurację, typy i wspólne asercje. Każdy folder lekcyjny jest niezależnym checkpointem, dlatego gotowy stan poprzedniej lekcji jest kopiowany do kolejnego folderu.

## Materiały z lekcji

- [Wideo na Vimeo](https://vimeo.com/1190945294)
- [chatgpt-prompt.txt](chatgpt-prompt.txt)
- [codex-podsumowanie-sesji.md](codex-podsumowanie-sesji.md)

## Źródła i materiały dodatkowe

- [Playwright, API testing](https://playwright.dev/docs/api-testing)
- [OpenAI Academy: Prompting fundamentals](https://openai.com/academy/prompting/)
- [OpenAI Academy: Using voice](https://academy.openai.com/public/clubs/work-users-ynjqu/resources/using-voice)
- [OpenAI Help: How do I create a good prompt for an AI model?](https://help.openai.com/en/articles/4936848-how-do-i-create-a-good-prompt)
- [OpenAI Help: Prompt management in Playground](https://help.openai.com/en/articles/9824968)
