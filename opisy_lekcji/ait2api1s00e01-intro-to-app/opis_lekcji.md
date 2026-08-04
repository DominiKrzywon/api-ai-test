# Prework: Intro do aplikacji

![Prework - intro do aplikacji](images/s00e01-title.webp)

## Po co jest ten prework?

To jest krótkie wejście do aplikacji, na której będziemy pracować w części API kursu. Zanim zaczniemy pisać testy, warto spokojnie zobaczyć, czym jest system: gdzie się logujemy, gdzie zakładamy konto, jak wygląda sklep, jakie akcje wykonuje użytkownik i które z tych akcji zamieniają się później w requesty HTTP.

Najważniejszy adres z tej lekcji to [https://awesome.byst.re](https://awesome.byst.re). To środowisko szkoleniowe, więc traktuj je jak plac zabaw do nauki testowania, a nie miejsce na prywatne dane. W dalszych lekcjach będziemy wracać do tego samego produktu, dokumentacji Swaggera i endpointów API, dlatego dobrze jest już teraz mieć własne konto testowe i rozumieć, jak przejść od kliknięcia w UI do requestu w API.

Ten materiał ma być bardziej orientacyjny niż techniczny. Po jego obejrzeniu nie musisz jeszcze znać wszystkich endpointów. Wystarczy, że wiesz, gdzie jest aplikacja, gdzie jest Swagger, jak podejrzeć requesty w Chrome DevTools i jak zalogowany użytkownik wiąże się z tokenem JWT używanym później w testach.

Ta lekcja nie jest instrukcją instalacji narzędzi. Przed rozpoczęciem części API wykonaj ogólny prework kursu dotyczący środowiska pracy: przygotuj Git, Node.js oraz wybrany interfejs Codex lub Codex CLI. Dzięki temu w Lekcji 0 możesz od razu pracować z repozytorium i kontekstem projektu, zamiast zatrzymywać się na konfiguracji narzędzi.

## Konto testowe i dane, których używamy

W aplikacji utwórz własne konto testowe przez formularz rejestracji. Używaj danych fikcyjnych, ale realistycznych: imienia i nazwiska, które łatwo rozpoznać w logach, adresu e-mail w domenie testowej oraz hasła spełniającego wymagania aplikacji. Nie wpisuj prawdziwych haseł, prywatnych adresów ani danych, których nie chcesz zostawiać w środowisku treningowym.

Dobre konto testowe powinno być wygodne do wielokrotnego użycia. Jeżeli w trakcie kursu będziesz wracać do koszyka, zamówień, logowania, wylogowania albo endpointów użytkownika, łatwiej będzie pracować na danych, które samodzielnie rozpoznajesz. To samo dotyczy późniejszych promptów do agentów: zamiast pisać ogólnie "zaloguj użytkownika", możesz podać konkretny scenariusz i dane testowe, które pasują do aplikacji.

Jeżeli podczas ćwiczeń nie masz pewności, jakie hasło wpisałeś, w kontrolowanym środowisku możesz podejrzeć pole hasła w DevTools i chwilowo zmienić typ inputa z `password` na `text`. To tylko trik do nauki i debugowania formularza, nie praktyka do pracy z realnymi hasłami użytkowników.

## Swagger i token: pierwszy kontrakt API

Dokumentacja API jest dostępna w Swagger UI pod adresem [https://awesome.byst.re/swagger-ui/index.html](https://awesome.byst.re/swagger-ui/index.html). Surowy kontrakt OpenAPI można otworzyć jako JSON: [https://awesome.byst.re/v3/api-docs](https://awesome.byst.re/v3/api-docs). Swagger jest tutaj mapą systemu: pokazuje metody HTTP, ścieżki endpointów, przykładowe body, statusy odpowiedzi i informację o tym, które operacje wymagają autoryzacji.

Pierwszym ważnym endpointem jest `POST /api/v1/users/signin`. Po poprawnym logowaniu zwraca token JWT oraz refresh token. Token JWT służy do wywoływania chronionych endpointów, czyli takich, które nie powinny działać dla anonimowego użytkownika. W Swaggerze można kliknąć `Authorize` i wkleić token jako bearer token. Od tego momentu Swagger będzie dodawał nagłówek `Authorization` do kolejnych requestów.

To jest bardzo ważny mechanizm dla kolejnych lekcji. Test API często nie zaczyna się od samego endpointu, który chcemy sprawdzić, tylko od przygotowania stanu: zarejestrowania użytkownika, zalogowania go i pobrania tokena. Jeżeli wywołasz chroniony endpoint bez tokena, powinieneś zobaczyć odpowiedź w stylu `401 Unauthorized`. Taki prosty eksperyment pomaga zrozumieć, czy test sprawdza logikę biznesową, czy tylko problem z autoryzacją.

## DevTools: jak zobaczyć requesty z aplikacji

Drugim narzędziem z tej lekcji jest zakładka Network w Chrome DevTools. Po otwarciu aplikacji możesz włączyć filtr `Fetch/XHR`, wykonać akcję w UI i zobaczyć request, który frontend wysłał do backendu. W praktyce oznacza to, że kliknięcie w aplikacji i endpoint w Swaggerze nie są dwoma osobnymi światami. To dwa sposoby patrzenia na ten sam system.

W DevTools zwracaj uwagę na metodę HTTP, URL, status odpowiedzi, payload requestu i odpowiedź backendu. Gdy logujesz użytkownika, zobaczysz request do endpointu logowania. Gdy dodajesz produkt do koszyka, zobaczysz request związany z koszykiem. Gdy przechodzisz przez zamówienie, pojawią się endpointy od zamówień. Późniejsze testy Playwright API będą automatyzować właśnie takie przepływy, tylko bez ręcznego klikania.

Ten sposób pracy jest szczególnie przydatny, gdy nie wiesz jeszcze, od którego endpointu zacząć. Najpierw wykonujesz scenariusz ręcznie, potem patrzysz w DevTools, a dopiero później przenosisz obserwację do Swaggera, OpenAPI albo testu automatycznego.

## Repozytoria projektu

Aplikacja z lekcji nie jest jednym repozytorium. To mały system złożony z kilku części, które razem tworzą środowisko do ćwiczeń z testowania API.

Najważniejsze repozytorium dla lekcji API to [test-secure-backend](https://github.com/slawekradzyminski/test-secure-backend). To tam znajdują się kontrolery, konfiguracja JWT, endpointy użytkowników, produktów, koszyka, zamówień, QR kodów, e-maili i logów ruchu. Gdy później będziemy pisać testy, backend będzie miejscem, w którym można sprawdzić, czy OpenAPI zgadza się z implementacją.

Frontend jest w repozytorium [vite-react-frontend](https://github.com/slawekradzyminski/vite-react-frontend). Dla tej lekcji nie musisz znać jego kodu, ale warto rozumieć jego rolę: UI pozwala wykonać scenariusz ręcznie, a DevTools pokazuje requesty, które frontend wysyła do backendu.

Środowisko treningowe spina repozytorium [awesome-localstack](https://github.com/slawekradzyminski/awesome-localstack). To ono opisuje lokalną orkiestrację, publiczny deployment, gateway, usługi pomocnicze, mockowane logowanie społecznościowe oraz mock LLM używany w późniejszych częściach kursu. W stacku pojawia się też [jms-email-consumer](https://github.com/slawekradzyminski/jms-email-consumer), czyli komponent pomocniczy do obsługi wiadomości e-mail.

## Opcja uruchomienia lokalnie

Na tym etapie nie musisz jeszcze uruchamiać całego środowiska lokalnie. Prework ma przede wszystkim pokazać publiczną aplikację, Swaggera i sposób eksploracji requestów. Lokalny stack przyda się później, gdy będziesz chciał pracować szybciej, resetować stan danych albo testować integracje bez zależności od publicznego środowiska.

Jeżeli będziesz uruchamiać aplikację lokalnie, punktem startu jest repozytorium `awesome-localstack` i jego profil `lightweight`. Ten profil składa razem frontend, backend, gateway, Keycloak oraz mock LLM. W dokumentacji repozytorium znajdziesz aktualne komendy startowe, adresy lokalne i listę usług. W opisie tej lekcji zostawiamy lokalne adresy poza główną listą materiałów, bo dla pierwszego kontaktu z aplikacją najważniejsza jest publiczna ścieżka pracy.

Warto zapamiętać relację między warstwami: UI pokazuje zachowanie użytkownika, DevTools pokazuje requesty, Swagger opisuje kontrakt API, a backend mówi, jak ten kontrakt jest zaimplementowany. W kolejnych lekcjach będziemy korzystać z tych perspektyw naraz.

## Materiały z lekcji

- [Aplikacja publiczna: awesome.byst.re](https://awesome.byst.re)
- [Swagger UI aplikacji](https://awesome.byst.re/swagger-ui/index.html)
- [OpenAPI JSON](https://awesome.byst.re/v3/api-docs)
- [Repozytorium backendu: test-secure-backend](https://github.com/slawekradzyminski/test-secure-backend)
- [Repozytorium frontendu: vite-react-frontend](https://github.com/slawekradzyminski/vite-react-frontend)
- [Repozytorium środowiska lokalnego i deploymentu: awesome-localstack](https://github.com/slawekradzyminski/awesome-localstack)
- [Repozytorium konsumenta e-mail: jms-email-consumer](https://github.com/slawekradzyminski/jms-email-consumer)

## Źródła i materiały dodatkowe

- [Chrome DevTools, Network panel reference](https://developer.chrome.com/docs/devtools/network/reference)
- [Chrome DevTools, Inspect network activity](https://developer.chrome.com/docs/devtools/network)
- [Swagger, Bearer Authentication](https://swagger.io/docs/specification/v3_0/authentication/bearer-authentication/)
- [OpenAPI Specification](https://swagger.io/specification/)
- [RFC 7519, JSON Web Token](https://datatracker.ietf.org/doc/html/rfc7519)
- [Playwright, API testing](https://playwright.dev/docs/api-testing)
