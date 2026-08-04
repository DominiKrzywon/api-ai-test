# Lekcja 7: Cleanup danych testowych

![Lekcja 7 - Cleanup danych testowych](images/l7-title.webp)

## Kod startowy i rezultat

- **Zacznij od:** [`l6`](https://github.com/AI-Testers-pl/ait2api1-api-ai/tree/master/l6) - wersji z fixture zalogowanego użytkownika.
- **Rezultat po lekcji:** [`l7`](https://github.com/AI-Testers-pl/ait2api1-api-ai/tree/master/l7) - fixture rozszerzonego o kontrolowany cleanup danych testowych.

## O co naprawdę chodzi w tej lekcji?

W poprzedniej lekcji fixture nauczył się tworzyć i logować użytkownika. To rozwiązało problem setupu, ale stworzyło nowy problem: testy zaczęły zostawiać po sobie dane. Na lokalnym środowisku można to czasem zignorować. Na środowisku współdzielonym szybko staje się to źródłem bałaganu i fałszywego poczucia stabilności.

Ta lekcja uczy, że dane testowe mają cykl życia. Nie wystarczy je utworzyć. Trzeba jeszcze wiedzieć, kto za nie odpowiada, jak długo powinny żyć i czy istnieje bezpieczny sposób sprzątania po teście.

![Problem danych pozostających po testach](images/l7-problem.webp)

## Ścieżka AI: agent jako narzędzie discovery

W tej lekcji człowiek nie zna od razu najlepszego endpointu cleanupu. To bardzo realistyczna sytuacja. W prawdziwym projekcie często wiemy, jaki efekt chcemy uzyskać, ale nie znamy jeszcze najlepszej drogi.

![Discovery cleanupu z agentem](images/l7-discovery.webp)

Agent dostaje problem: fixture tworzy użytkownika, a my chcemy po sobie sprzątać. Jego zadaniem nie jest od razu pisać kod, tylko poszukać możliwości w README, OpenAPI i live API. Dzięki temu AI staje się partnerem w discovery, a nie tylko generatorem implementacji.

Ważny jest też moment weryfikacji. Sama nazwa endpointu nie wystarcza. Agent znajduje możliwe endpointy, ale dopiero sprawdzenie realnego zachowania pokazuje, że `right-to-be-forgotten` zwraca `204` i faktycznie uniemożliwia ponowne logowanie użytkownika. To jest różnica między zgadywaniem a eksploracją.

![Endpoint cleanupu użytkownika](images/l7-endpoint.webp)

## Ścieżka API i Playwright: cleanup jako część fixture

Cleanup powinien być blisko miejsca, które tworzy dane. Jeżeli fixture rejestruje użytkownika, to fixture jest naturalnym miejscem na teardown. Dzięki temu test nie musi pamiętać o sprzątaniu, a odpowiedzialność za cykl życia danych pozostaje w jednym module.

![Pełny cykl fixture](images/l7-fixture.webp)

To podejście dobrze pasuje do Playwrighta, bo fixture może przygotować dane przed testem, oddać je scenariuszowi, a po zakończeniu wykonać cleanup. Test zachowuje czytelność, a infrastruktura pilnuje porządku.

Nazewnictwo ma tu duże znaczenie. `forgetUser` lepiej opisuje intencję niż techniczne `deleteUser`, jeśli endpoint realizuje "right to be forgotten". Dobre nazwy pomagają ludziom, ale pomagają też agentom, które później czytają kod i próbują dopasować się do stylu projektu.

![Nazwy helperów opisujące intencję biznesową](images/l7-business-names.webp)

Cleanup w fixture ma sens wtedy, gdy dane są tworzone przez fixture i każdy test powinien po nich posprzątać w ten sam sposób. Jeśli cleanup jest częścią zachowania, które testujesz, powinien być widoczny w scenariuszu. Jeśli cleanup się nie uda, zwykle lepiej zostawić wyraźny sygnał diagnostyczny niż cicho ukrywać problem. Przy środowiskach współdzielonych warto też ograniczać ryzyko usunięcia cudzych danych: używać unikalnych prefiksów, zapisywać właściciela danych testowych albo pracować w izolowanym tenantcie.

## Jak przenieść ten wzorzec do własnego projektu?

Przy każdym teście, który tworzy dane, zadaj pytanie: co stanie się z tym stanem po zakończeniu testu? Jeśli odpowiedź brzmi "zostanie w środowisku", świadomie oceń koszt. Czasem to akceptowalne. Często jednak prowadzi do spowolnienia, limitów, trudniejszego debugowania albo nieprzewidywalnych zależności między testami.

Nie każdy cleanup musi oznaczać twarde usunięcie rekordu. Czasem lepsze jest oznaczenie danych prefixem, reset przez API administracyjne, izolowany tenant albo środowisko ephemeral. Najważniejsze jest to, żeby strategia była świadoma i zapisana w frameworku testowym, a nie zostawiona pamięci autora testu.

![Najważniejsze wnioski o cleanupie](images/l7-recap.webp)

## Materiały z lekcji

- [Wideo na Vimeo](https://vimeo.com/1197435114)
- [codex-podsumowanie-sesji.md](codex-podsumowanie-sesji.md)

## Źródła i materiały dodatkowe

- [Playwright, Fixtures](https://playwright.dev/docs/test-fixtures)
- [Playwright, API testing](https://playwright.dev/docs/api-testing)
- [OWASP, Test Data Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Test_Data_Management_Cheat_Sheet.html)
- [OWASP, REST Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html)
