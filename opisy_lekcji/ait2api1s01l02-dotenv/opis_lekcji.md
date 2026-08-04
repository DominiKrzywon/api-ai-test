# Lekcja 2: Dotenv i bezpieczniejsze credentiale

![Lekcja 2 - tytuł](images/l2-title.webp)

## O co naprawdę chodzi w tej lekcji?

Ta lekcja zaczyna się od pozornie małego problemu: credentiale znajdują się w kodzie testów. W praktyce jest to jedna z tych decyzji, które szybko przestają być "małym problemem". Sekrety w repozytorium utrudniają współpracę, zwiększają ryzyko wycieku i sprawiają, że projekt testowy jest mniej przenośny.

Przeniesienie wartości do `.env` nie jest tylko refaktoryzacją. To wprowadzenie granicy między kodem a konfiguracją środowiska. Kod powinien wiedzieć, jakich zmiennych potrzebuje. Nie powinien jednak przechowywać prawdziwych sekretów. Dokumentacja powinna mówić, jak przygotować lokalne środowisko, ale bez ujawniania wartości.

## Ścieżka AI: agent jako partner do decyzji technicznej

W tej lekcji agent nie dostaje od razu zadania "zmień kod". Najpierw ma pomóc w rozpoznaniu opcji. To ważny wzorzec pracy z AI: zanim agent zacznie edytować pliki, może porównać możliwe rozwiązania, wskazać ryzyka i zaproponować prostą ścieżkę.

![Najpierw discovery z agentem](images/l2-pair-programming.webp)

Przy konfiguracji i sekretach taka rozmowa jest szczególnie cenna, bo błędy często nie są widoczne w samej implementacji. Testy mogą przechodzić, a mimo to projekt może mieć sekret w repozytorium, brak `.env.example`, niejasny README albo cichy fallback, który ukrywa błędną konfigurację.

Po implementacji agent wraca w roli reviewera. To drugi ważny wzorzec z tej lekcji. Proszenie AI o review diffu ma sens wtedy, gdy człowiek wie, czego szuka: czy sekret nie został w kodzie, czy `.gitignore` jest poprawny, czy komunikat błędu jest czytelny i czy rozwiązanie nie jest zbyt skomplikowane.

![AI-generated code zawsze przechodzi review](images/l2-review.webp)

## Ścieżka API i Playwright: konfiguracja jako część testowalności

Testy API prawie zawsze zależą od środowiska. Potrzebują adresu API, użytkownika testowego, hasła, tokenów albo flag. Jeżeli te wartości są zaszyte w kodzie, testy działają tylko w jednym kontekście. Jeżeli są pobierane z konfiguracji, projekt może działać lokalnie, w CI i na różnych środowiskach bez zmiany kodu.

W tej lekcji ważny jest też fail fast. Gdy brakuje wymaganej zmiennej, testy powinny zatrzymać się wcześnie z jasnym komunikatem. Cichy fallback jest wygodny tylko przez chwilę. Później utrudnia debugowanie, bo testy zaczynają działać na przypadkowych wartościach albo łączą się z nie tym środowiskiem.

![Discovery, decyzja, dopiero kod](images/l2-prompt.webp)

`.env.example` pełni tu rolę kontraktu konfiguracji. Pokazuje, jakie zmienne są wymagane, ale nie zawiera prawdziwych sekretów. README powinno wyjaśnić, jak przygotować własny `.env`. Dzięki temu konfiguracja staje się częścią projektu, a nie wiedzą ukrytą u jednej osoby.

![Zmiany w L2](images/l2-folder.webp)

## Jak przenieść ten wzorzec do własnego projektu?

Przejrzyj projekt testowy pod kątem wartości, które nie powinny być w kodzie: hasła, tokeny, adresy środowisk, identyfikatory kont testowych. Dla każdej takiej wartości zdecyduj, czy powinna trafić do zmiennej środowiskowej, konfiguracji CI albo bezpiecznego magazynu sekretów.

Najprostsza reguła transferu jest taka: lokalne wartości trafiają do prywatnego `.env`, nazwy wymaganych zmiennych i przykładowe puste wartości trafiają do `.env.example`, a prawdziwe wartości używane w pipeline trafiają do secret store w CI. Te trzy warstwy nie powinny się mieszać. `.env.example` ma uczyć konfiguracji, a nie przechowywać sekret. CI ma dostarczać realne wartości bez commitowania ich do repozytorium.

Następnie zadbaj o trzy rzeczy: `.env.example`, jasny błąd przy braku konfiguracji i instrukcję w README. To mała inwestycja, ale znacząco poprawia przenośność testów i bezpieczeństwo pracy zespołu.

![Dwa nowe patterny pracy z AI](images/l2-recap.webp)

## Kod startowy i rezultat lekcji

Rozpocznij w folderze [l2](https://github.com/AI-Testers-pl/ait2api1-api-ai/tree/master/l2), który zawiera rezultat lekcji o `signin`. Rezultat tej lekcji znajduje się w folderze [l3](https://github.com/AI-Testers-pl/ait2api1-api-ai/tree/master/l3): credentiale są ładowane z lokalnego `.env`, a `.env.example` dokumentuje wymagane zmienne bez publikowania sekretów.

## Materiały z lekcji

- [Wideo na Vimeo](https://vimeo.com/1190945293)
- [codex-podsumowanie-sesji.md](codex-podsumowanie-sesji.md)

## Źródła i materiały dodatkowe

- [Playwright, Environment variables and `.env` files](https://playwright.dev/docs/test-parameterize#env-files)
- [dotenv, README and configuration options](https://github.com/motdotla/dotenv#readme)
- [GitHub Actions, Using secrets in workflows](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets)
- [OWASP, Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
- [GitHub Blog, Beyond prompt crafting: How to be a better partner for your AI pair programmer](https://github.blog/ai-and-ml/github-copilot/beyond-prompt-crafting-how-to-be-a-better-partner-for-your-ai-pair-programmer/)
- [GitHub Docs, Responsible use of GitHub Copilot code review](https://docs.github.com/en/copilot/responsible-use/code-review)
