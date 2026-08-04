# Lekcja 0: Context engineering

![Lekcja 0 - tytuł](images/l0-title.webp)

## O co naprawdę chodzi w tej lekcji?

Ta lekcja ustawia fundament całego kursu. Nie chodzi w niej tylko o przygotowanie README ani o uporządkowanie kilku informacji technicznych. Chodzi o zrozumienie, że praca z AI w projekcie testowym zaczyna się dużo wcześniej niż w momencie wpisania prompta "napisz testy".

Agent kodujący działa na podstawie kontekstu, który mu dostarczymy albo który sam znajdzie w repozytorium. Jeżeli projekt nie mówi jasno, jak go uruchomić, gdzie jest API, jak wygląda dokumentacja kontraktu i jakie są zasady pracy, agent będzie zgadywał. Czasem zgadnie poprawnie, ale w praktyce takie zgadywanie szybko prowadzi do przypadkowych decyzji, niespójnych testów i trudnego review.

Context engineering w tym kursie oznacza świadome przygotowanie środowiska pracy dla człowieka i agenta. README, lokalna dokumentacja, komendy uruchomieniowe, opis API i krótki kontekst biznesowy są częścią systemu testowego, a nie dodatkiem "na później".

![Concept - context engineering](images/l0-concept.webp)

## Ścieżka AI: kontekst przed promptem

Najważniejsza lekcja AI jest prosta: dobry prompt nie naprawi braku kontekstu. Jeżeli agent nie wie, z jakim projektem pracuje, jaki jest cel testów i jak uruchomić środowisko, to nawet bardzo elegancka instrukcja będzie krucha.

W tej lekcji model pomaga wygenerować README, ale nie wymyśla projektu od zera. Dostaje fakty, które mają znaleźć się w dokumencie, a jego zadaniem jest je uporządkować. To istotna różnica. AI nie jest tu źródłem prawdy o aplikacji. Jest narzędziem redakcyjnym, które pomaga zamienić surowy kontekst w czytelny materiał startowy.

W praktyce taki dokument staje się pierwszą warstwą pamięci projektu. Kolejne prompty mogą być krótsze, bo część odpowiedzi na pytania agenta już znajduje się w repozytorium. To właśnie dlatego warto od początku dbać o jakość kontekstu: każdy kolejny agent będzie go czytał i traktował jako wskazówkę, jak należy pracować.

![Anatomia promptu](images/l0-prompt.webp)

Prompt z tej lekcji znajduje się w pliku [chatgpt-prompt.txt](chatgpt-prompt.txt). Warto zwrócić uwagę, że prompt nie prosi o kreatywne dopowiadanie. Prosi o uporządkowanie konkretnych faktów i przygotowanie krótkiej dokumentacji po angielsku.

## Ścieżka API i Playwright: projekt musi być uruchamialny

Testy API są bardzo wrażliwe na szczegóły środowiska. Potrzebują adresu bazowego, wiedzy o endpointach, sposobu uruchomienia suite, a czasem także informacji o danych testowych i ograniczeniach backendu. Jeżeli te informacje są rozsypane po rozmowach, terminalu albo pamięci autora, projekt nie jest naprawdę gotowy do pracy zespołowej.

README powinno pomóc odpowiedzieć na pytania, które pojawią się przed pierwszym testem: jak zainstalować zależności, jak uruchomić testy, gdzie znaleźć OpenAPI, jak odpytać API przez `curl`, jakiego stylu asercji oczekujemy i czego nie należy commitować. To są podstawowe elementy ergonomii projektu testowego.

![Sprawdzenie dostępu agenta do curl](images/l0-terminal.webp)

![Checklist - zadania lekcji](images/l0-checklist.webp)

W tej lekcji API i Playwright są jeszcze tłem, ale to ważne tło. Jeśli projekt od początku opisuje kontrakt API i sposób pracy z requestami, późniejsze lekcje mogą skupić się na jakości testów, a nie na odgadywaniu konfiguracji.

## Jak przenieść ten wzorzec do własnego projektu?

Zanim poprosisz agenta o pierwszy test, przygotuj krótki dokument startowy. Nie musi być długi. Powinien jednak jasno powiedzieć, czym jest projekt, jak go uruchomić, jakie są najważniejsze komendy, gdzie znajduje się kontrakt API i jakie decyzje projektowe są nietypowe.

Dobrym sprawdzianem jest pytanie: czy nowa osoba w zespole albo nowy agent potrafiłby po tym README uruchomić testy i zrozumieć pierwszy problem bez dodatkowej rozmowy? Jeśli odpowiedź brzmi "nie", to brakuje kontekstu.

![Porównanie - bez kontekstu vs z kontekstem](images/l0-comparison.webp)

Przed pierwszym testem API warto mieć w README przynajmniej kilka bardzo konkretnych informacji: komendę instalacji, komendę uruchomienia testów, adres bazowy API, miejsce z OpenAPI lub Swagger UI, przykładowy request przez `curl` i informację, czy testy wymagają danych środowiskowych. Bez tego agent może wygenerować test na zły adres, użyć nieistniejącego endpointu albo stworzyć własny styl konfiguracji zamiast dopasować się do projektu.

Nie chodzi o dokumentację idealną. Chodzi o dokumentację wystarczająco dobrą, aktualną i blisko kodu. W projektach wykorzystujących AI taki kontekst staje się częścią jakości technicznej, bo wpływa bezpośrednio na decyzje generowane przez agentów.

![Podsumowanie lekcji](images/l0-recap.webp)

## Kod startowy i rezultat lekcji

W tej lekcji pracujemy na poziomie głównego repozytorium. Punktem odniesienia i rezultatem jest [główny README projektu](https://github.com/AI-Testers-pl/ait2api1-api-ai/blob/master/README.md), który opisuje strukturę kursu, dokumentację API, publiczne środowisko, Swagger UI oraz możliwość użycia `curl`. Folder [l1](https://github.com/AI-Testers-pl/ait2api1-api-ai/tree/master/l1) jest osobnym, minimalnym punktem startowym do pierwszej lekcji implementacyjnej.

## Materiały z lekcji

- [Wideo na Vimeo](https://vimeo.com/1190943395)
- [chatgpt-prompt.txt](chatgpt-prompt.txt)
- [codex-podsumowanie-sesji.md](codex-podsumowanie-sesji.md)

## Źródła i materiały dodatkowe

- [LangChain, Context engineering in agents](https://docs.langchain.com/oss/python/langchain/context-engineering)
- [Microsoft, Multi-agent Reference Architecture, Context Engineering](https://microsoft.github.io/multi-agent-reference-architecture/docs/context-engineering/Context-Engineering.html)
- [Anthropic, Prompt engineering overview](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview)
- [Anthropic, Claude best practices](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/claude-4-best-practices)
- [OpenAPI Specification](https://spec.openapis.org/oas/latest.html)
- [Swagger, What is OpenAPI?](https://swagger.io/docs/specification/v3_0/about/)
- [curl documentation](https://curl.se/docs/)
