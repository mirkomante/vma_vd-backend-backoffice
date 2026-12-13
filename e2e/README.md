# Verifica e2e Area App (Playwright Test)

Motore v2 descritto in `docs/design/verifica/percorso-test-v2.md`.

## Comandi

```bash
pnpm build:candidata # build locale della candidata + impronta per il riuso e2e
pnpm e2e:smoke    # suite di fumo (~60 s, progetto telefono-390-chiaro)
pnpm e2e          # tutti i progetti definiti in playwright.config.ts
pnpm e2e:controlli [spec...] [opzioni Playwright] # controlli, un solo worker
pnpm e2e:wire     # cablaggio id controlli ↔ test / NON PROVATO
pnpm test:unit    # unitari lib/**/*.test.ts ed e2e/lib/**/*.test.ts, alias inclusi
pnpm typecheck    # include e2e/tsconfig.json
```

`pnpm build` resta il comando di produzione usato da Docker/Cloud Build e non invoca
strumenti e2e. Usare `pnpm build:candidata` solo in locale quando il giro e2e successivo
deve riusare esattamente quella build.

## Avanzamento

```bash
tail -f .next/e2e-progress.log
```

## Esiti

`docs/design/verifica/esiti/<data>-T0/` — `rapporto.md`, `risultati.json`, screenshot in `img/`.

## Variabili

- `PAYLOAD_DISABLE_PUSH=1` — niente push schema interattivo durante i test (impostata dal config).
- `E2E_WEBKIT=1` — aggiunge il progetto `webkit-390-chiaro`; senza la variabile WebKit resta escluso.
- Un solo giro: lock in `.next/e2e.lock` (PID).

I controlli nuovi possono usare `ctest(titolo, profili, fn)` da `e2e/fixtures`: l'helper
aggiunge la selezione dei progetti dichiarati senza richiedere suffissi nel titolo. I test
esistenti con `projectTag()` restano compatibili. Se la selezione produce zero test, il
comando fallisce con il messaggio `0 test selezionati`.
