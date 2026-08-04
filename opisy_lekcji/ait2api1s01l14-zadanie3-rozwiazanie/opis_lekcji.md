# Lekcja 14: Zadanie 3 - rozwiązanie

![Lekcja 14 - Zadanie 3 rozwiązanie](images/l14-title.webp)

## Kod startowy i rezultat

- **Stan przed rozwiązaniem:** [`l11`](https://github.com/AI-Testers-pl/ait2api1-api-ai/tree/master/l11).
- **Rozwiązanie pokazane w lekcji:** [`l12`](https://github.com/AI-Testers-pl/ait2api1-api-ai/tree/master/l12).

## O co naprawdę chodzi w tej lekcji?

Ta lekcja pokazuje rozwiązanie zadania z testowania Mocka LLM, ale najważniejszy
nie jest tu sam kod testów. Ważniejsze jest podejście: zanim poprosimy agenta o
implementację, trzeba zrozumieć, co właściwie testujemy. Endpointy strumieniowe
różnią się od zwykłego JSON-a, bo odpowiedź przychodzi fragmentami, a test musi
sprawdzić nie tylko status HTTP, ale też kolejność zdarzeń, zakończenie streamu i
sensowność danych po złożeniu odpowiedzi.

W praktyce oznacza to wolniejszy start. Najpierw prosimy agenta o wyjaśnienie
mechanizmu, przykłady, możliwe pułapki i plan pracy. Dopiero później przechodzimy
do implementacji. Dzięki temu testy nie są tylko wynikiem automatycznego
wygenerowania kodu, ale efektem świadomej decyzji, co jest częścią kontraktu API.

![Najpierw zrozum, potem automatyzuj](images/l14-overlay-learn-before-automating.webp)

## Ścieżka AI: agent jako nauczyciel i reviewer

W tej części kursu agent nie jest używany wyłącznie jako generator kodu. Jego
pierwszą rolą jest przyspieszenie nauki. Gdy trafiamy na nowy typ endpointu,
warto poprosić model o wyjaśnienie zachowania systemu, przykład przebiegu
request-response i wskazanie tego, co powinno znaleźć się w teście.

Drugim ważnym krokiem jest review planu. Agent może poprawnie rozpoznać ogólny
wzorzec, ale nadal może przyjąć fałszywe założenie. W lekcji pojawia się właśnie
taki moment: trzeba odróżnić prawdziwe zachowanie modelu LLM od zachowania mocka,
który jest kontrolowany i deterministyczny. To dobra zasada do zapamiętania:
jeśli testujemy mock, testujemy jego kontrakt w naszym systemie, a nie całą
nieprzewidywalność prawdziwego dostawcy.

Po implementacji agent wraca jeszcze jako reviewer. Pomaga uprościć testy,
wydzielić powtarzalne fragmenty i nazwać asercje tak, żeby opisywały zachowanie
biznesowe, a nie tylko techniczny kształt danych. To szczególnie ważne przy
streamingu, gdzie test bardzo łatwo zamienia się w zbiór niskopoziomowych
sprawdzeń bez czytelnego sensu.

![Review testów pod kątem czytelności biznesowej](images/l14-overlay-review-loop.webp)

## Ścieżka API i Playwright: jak testować streaming

W zwykłych testach API często wystarczy wysłać request, odczytać JSON i sprawdzić
kilka pól. Przy endpointach strumieniowych trzeba myśleć inaczej. Odpowiedź jest
procesem, więc test powinien zebrać fragmenty streamu, sprawdzić ich kolejność,
wykryć poprawny koniec odpowiedzi i dopiero wtedy ocenić wynik jako całość.

Mock LLM jest tu pomocny, bo pozwala zbudować stabilne testy. Nie chcemy, żeby
test zależał od losowej odpowiedzi modelu albo od chwilowej dostępności zewnętrznej
usługi. Chcemy za to potwierdzić, że backend wystawia endpointy w przewidywalny
sposób, poprawnie zwraca dane i zachowuje kontrakt, którego później użyje
aplikacja.

![Testowanie strumienia odpowiedzi Mocka LLM](images/l14-overlay-event-stream-mock.webp)

## Jak przenieść ten wzorzec do własnego projektu?

Najbardziej uniwersalny wzorzec z tej lekcji brzmi: gdy testujesz coś nowego,
zacznij od nauki i planu, nie od kodu. Daj agentowi kontekst repozytorium,
istniejące testy, opis endpointu, oczekiwania jakościowe i poproś go o plan.
Potem przeczytaj ten plan jak reviewer, a nie jak odbiorca gotowej odpowiedzi.

W implementacji warto oddzielić warstwę niskopoziomową od intencji testu. Parser
streamu, składanie chunków czy pomocnicze funkcje mogą być techniczne. Sam test
powinien jednak czytać się możliwie biznesowo: czy stream startuje poprawnie, czy
zwraca oczekiwane fragmenty, czy kończy się czysto i czy odpowiedź ma sens dla
klienta API.

Ten sam schemat przyda się poza Mockiem LLM: przy webhookach, Server-Sent Events,
długich operacjach asynchronicznych, kolejkach zdarzeń i wszędzie tam, gdzie
odpowiedź systemu nie jest pojedynczym obiektem JSON, tylko sekwencją zdarzeń.

## Materiały z lekcji

- Finalny film: `ait2api1s01l14-zadanie3-rozwiazanie`
- Zadanie do tej lekcji: `../ait2api1s01l13-zadanie3/ZADANIE.md`
- Transkrypcja wideo: `transkrypcja-video.srt`

## Źródła i materiały dodatkowe

- [Playwright, API testing](https://playwright.dev/docs/api-testing)
- [Playwright, fixtures](https://playwright.dev/docs/test-fixtures)
- [MDN, Using server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events)
- [MDN, EventSource](https://developer.mozilla.org/en-US/docs/Web/API/EventSource)
- [Ollama API documentation](https://github.com/ollama/ollama/blob/main/docs/api.md)
