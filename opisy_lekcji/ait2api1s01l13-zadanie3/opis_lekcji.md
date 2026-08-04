# Lekcja 13: Zadanie 3 - testy Mocka LLM

![Lekcja 13 - Zadanie 3](images/l13-title.webp)

## Kod startowy i rezultat

- **Zacznij od:** [`l11`](https://github.com/AI-Testers-pl/ait2api1-api-ai/tree/master/l11).
- **Po własnej próbie porównaj z:** [`l12`](https://github.com/AI-Testers-pl/ait2api1-api-ai/tree/master/l12). To oficjalne rozwiązanie i spoiler - najpierw wykonaj zadanie samodzielnie.

## Dlaczego to zadanie jest ważne?

To zadanie przenosi testy API z klasycznych odpowiedzi JSON do świata strumieniowania. Endpointy Mocka LLM nie zwracają jednego gotowego obiektu, tylko sekwencję zdarzeń `text/event-stream`. Test musi więc rozumieć, jak zebrać odpowiedź z wielu fragmentów, jak znaleźć końcowe zdarzenie i jak odróżnić stabilny kontrakt od szczegółów, które mogą się zmieniać między uruchomieniami.

Drugi ważny element to praca z kontrolowanym mockiem. Nie testujemy tutaj jakości odpowiedzi modelu językowego. Testujemy kontrakt backendu: autoryzację, walidację wejścia, format streamu, przekazywanie modelu i promptu, a w przypadku tool callingu także to, czy backend potrafi wykonać narzędzie i kontynuować odpowiedź.

![Anatomia testu streamingowego](images/l13-mock-streaming-anatomy.webp)

## Jak myśleć przed implementacją?

Najpierw potraktuj endpointy Ollamy jako osobną grupę ryzyka. W zwykłym teście JSON często wystarczy odczytać `response.json()` i sprawdzić kilka pól. Tutaj potrzebujesz helpera, który przeczyta stream, rozpozna kolejne zdarzenia `data:`, sparsuje ich JSON i pozwoli na asercje na zebranej treści.

Warto zacząć od endpointu definicji narzędzi, bo jest najprostszy: zwraca zwykły JSON i pokazuje, jakie toolsy są dostępne dla endpointu `chat/tools`. Dopiero potem przejdź do `generate`, `chat` i `chat/tools`, gdzie trzeba zebrać stream i sprawdzić stabilne fragmenty odpowiedzi.

Nie zakładaj, że każdy szczegół streamu jest dobrym kontraktem testowym. Liczba chunków, identyfikatory tool calli i znaczniki czasu mogą być dynamiczne. Lepsze asercje to: status, content type, nagłówki cache, końcowe `done=true`, spójność modelu, obecność treści z deterministycznego mocka oraz struktura tool calla.

## Jak prowadzić agenta?

Dobry prompt do agenta powinien najpierw wymusić eksplorację. Poproś go, żeby przeczytał aktualny plan testów API, sprawdził istniejące fixture'y, klientów HTTP i helpery, a potem zaproponował minimalny zestaw nowych plików. Przy streamingu szczególnie łatwo dodać przypadkową abstrakcję albo kruche asercje, więc plan przed kodowaniem ma tu większą wartość niż zwykle.

![Plan pracy nad zadaniem](images/l13-assignment-workflow.webp)

Agent powinien też zweryfikować live kontrakt, a nie tylko przepisać OpenAPI. Jeżeli dokumentacja sugeruje `404` dla brakującego modelu, ale kontrolowany mock w aktywnym środowisku zwraca stream `200`, test ma opisywać zachowanie środowiska albo zostawić taki przypadek jako świadomie niezaimplementowany. W przeciwnym razie powstaje test, który wygląda poprawnie w teorii, ale nie jest użyteczną regresją.

Na końcu poproś agenta o review diffu. Sprawdź, czy testy korzystają z istniejącego fixture zalogowanego użytkownika, czy helper SSE jest mały i zrozumiały, czy asercje nie są przesadnie powiązane z liczbą tokenów oraz czy plan testów API został zaktualizowany.

## Na co uważać w testach API?

Największa pułapka w tym zadaniu to pomylenie testu backendowego kontraktu z testem samego modelu. Jeżeli test oczekuje kreatywnej odpowiedzi LLM, będzie niestabilny. Jeżeli używa deterministycznego mocka i sprawdza stabilne reguły streamu, staje się użyteczną regresją.

![Dobór poziomu asercji](images/l13-model-choice.webp)

Druga pułapka to tool calling. Dynamiczny identyfikator tool calla nie powinien być sprawdzany jako dokładny string, ale nazwa funkcji, argumenty i obecność wiadomości `role=tool` są już dobrym kontraktem. Dzięki temu test potwierdza rzeczywisty przepływ: model prosi o narzędzie, backend je wykonuje, a odpowiedź wraca do streamu.

Szczegółowy opis endpointów i kryteria akceptacji znajduje się w [ZADANIE.md](ZADANIE.md). Potraktuj ten plik jako kontrakt zadania, a opis lekcji jako wskazówki, jak prowadzić pracę i czego pilnować przy testach streamingowych.

## Materiały z lekcji

- [Wideo na Vimeo](https://vimeo.com/1201020659)
- [ZADANIE.md](ZADANIE.md)

## Źródła i materiały dodatkowe

- [Playwright, API testing](https://playwright.dev/docs/api-testing)
- [Playwright, APIRequestContext](https://playwright.dev/docs/api/class-apirequestcontext)
- [MDN, Using server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events)
- [MDN, EventSource](https://developer.mozilla.org/en-US/docs/Web/API/EventSource)
- [Ollama API documentation](https://github.com/ollama/ollama/blob/main/docs/api.md)
- [OpenAPI Specification](https://spec.openapis.org/oas/latest.html)
