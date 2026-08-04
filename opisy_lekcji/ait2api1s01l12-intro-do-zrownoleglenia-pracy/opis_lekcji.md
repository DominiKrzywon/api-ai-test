# Lekcja 12: Plan zrównoleglenia pracy

![Lekcja 12 - Plan zrównoleglenia pracy](images/l12-title.webp)

## Kod startowy i rezultat

- **Zacznij od:** [`l10`](https://github.com/AI-Testers-pl/ait2api1-api-ai/tree/master/l10) - projektu po pracy z repozytoryjnym skillem.
- **Rezultat po lekcji:** [`l11`](https://github.com/AI-Testers-pl/ait2api1-api-ai/tree/master/l11) - uporządkowanego planu z blokerami i niezależnymi strumieniami pracy.

## O co naprawdę chodzi w tej lekcji?

Ta lekcja pokazuje moment, w którym praca z agentem przestaje być tylko sekwencyjnym "zrób kolejne zadanie". Gdy projekt rośnie, pojawia się pytanie: które części pracy można prowadzić równolegle, a które muszą czekać na wspólny fundament. W testach API takim fundamentem bywa fixture, typy klientów HTTP, uzgodniony kontrakt endpointu albo decyzja, jak tworzymy dane testowe.

Zrównoleglenie nie zaczyna się od uruchomienia kilku agentów naraz. Zaczyna się od planu, który jasno pokazuje zależności. Bez tego dwa strumienie pracy mogą poprawiać te same pliki, zakładać inne kontrakty albo blokować się nawzajem. Dobry plan odpowiada na pytania: co jest już gotowe, co jest blokerem, co można robić niezależnie i jaki jest sensowny porządek dostarczania zmian.

![Cel planu: zależności, graf i taski](images/l12-parallel-plan-goal.webp)

## Ścieżka AI: agent jako partner w planowaniu

W lekcji agent dostaje szeroki kontekst: aktualny plan testów API, repozytorium backendu, repozytorium mocków LLM i oczekiwanie, że ma zaproponować dalszy podział pracy. To nie jest prompt na szybką implementację. To prompt na uporządkowanie projektu przed implementacją.

Ten sposób pracy ma dużą przewagę nad krótkim poleceniem typu "podziel zadania". Agent może najpierw sprawdzić, co faktycznie istnieje w projekcie, a potem nazwać zależności na podstawie kodu i dokumentacji. Dzięki temu plan nie jest listą życzeń. Jest mapą pracy, która pomaga człowiekowi zdecydować, czy możemy ruszyć z kilkoma wątkami jednocześnie.

![Kontekst do prompta](images/l12-prompt-context-pack.webp)

W praktyce warto dać agentowi duży pakiet startowy: dokumentację, repozytoria, aktualny plan, styl pracy zespołu i ograniczenia techniczne. Im lepiej agent rozumie kontekst, tym bardziej naturalnie potrafi wpisać kolejną zmianę w istniejący projekt. Później prompt może być krótszy, bo wspólny sposób pracy jest już zapisany w planie, skillu albo dokumentacji repozytorium.

## Ścieżka API i Playwright: zależności przed równoległością

Od strony testów API najważniejszy jest graf zależności. Jeżeli testy adminowe wymagają osobnego sposobu logowania, to fixture adminowy staje się blokerem dla całego strumienia. Jeżeli endpointy LLM korzystają ze streamingu HTTP, mogą wymagać osobnego podejścia do asercji. Jeżeli testy modyfikują dane, trzeba najpierw ustalić, jak tworzymy i sprzątamy dane testowe.

To pozwala oddzielić pracę, którą rzeczywiście można wykonywać równolegle, od pracy, która tylko wygląda na niezależną. Jeden agent albo jedna osoba może pracować nad endpointami niewymagającymi admina. Drugi strumień może przygotowywać fixture adminowy i testy, które od niego zależą. Trzeci może analizować endpointy LLM i ich kontrakt. Warunek jest jeden: każdy strumień musi wiedzieć, od czego zależy i czego nie powinien zmieniać po drodze.

![Graf zaleznosci](images/l12-dependency-graph-delivery-order.webp)

W Playwright oznacza to bardziej świadome projektowanie fixture, klientów API i danych testowych. Równoległość testów jest wartością dopiero wtedy, gdy izolacja jest zaprojektowana. Inaczej szybciej uruchomione testy mogą produkować niestabilne wyniki, bo kilka scenariuszy walczy o ten sam stan aplikacji.

## Jak przenieść ten wzorzec do własnego projektu?

Najpierw poproś agenta o eksplorację, a nie o kod. Daj mu aktualny plan, najważniejsze foldery projektu i cel: znaleźć zależności, blokery oraz wątki pracy. Poproś o rekomendowany porządek dostarczania zmian. Dopiero po review takiego planu warto delegować konkretne strumienie.

Dobry wynik takiej pracy powinien nazwać bloker, wskazać pracę niezależną i pokazać ryzyka kolizji. Jeżeli agent proponuje "można robić wszystko naraz", to zwykle znaczy, że nie zrozumiał jeszcze projektu wystarczająco dobrze. Równoległość jest skuteczna wtedy, gdy wiemy, gdzie jest wspólny fundament.

Ten wzorzec dobrze łączy się ze skillami z poprzedniej lekcji. Skill może pilnować procesu, a plan zależności może pilnować kolejki pracy. Razem dają agentowi nie tylko instrukcję "jak pracujemy", ale też aktualną mapę "nad czym warto pracować teraz".

## Materiały z lekcji

- aktualizowany plan testów API: `api-test-plan.md`
- przykład pracy z długim promptem kontekstowym
- graf zależności pokazujący blokery równoleglenia pracy
- podział pracy na strumienie: endpointy bez admina, fixture adminowy, endpointy wymagające osobnego podejścia

## Źródła i materiały dodatkowe

- [Playwright, Parallelism](https://playwright.dev/docs/test-parallel)
- [Playwright, Test fixtures](https://playwright.dev/docs/test-fixtures)
- [GitHub Docs, Using jobs in a workflow](https://docs.github.com/en/actions/using-jobs)
- [Mermaid, Flowcharts](https://mermaid.js.org/syntax/flowchart.html)
- [Atlassian, Dependency mapping](https://www.atlassian.com/team-playbook/plays/dependency-mapping)
