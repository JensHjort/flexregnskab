# Værktøjer

## InterFlex-sammenligning

Den samme sammenligning findes i appen under **Overblik → Sammenlign med InterFlex**. Scriptet her er til, når du vil køre den uden browser, gemme resultatet som CSV eller prøve en anden pauseregel.

`interflex-compare.mjs` regner flexsaldoen med appens egen beregning og stiller den op dag for dag mod InterFlex' "Balance". Dage, hvor saldoen ikke stemmer, markeres med `<<`, og kolonnen "Hvorfor" siger, om det er netto (pauseregel), normtid eller noget tredje.

Kræver [Node.js](https://nodejs.org) 18 eller nyere. Ingen installation ud over det.

```
node tools/interflex-compare.mjs "Month Journal.html"
node tools/interflex-compare.mjs "Month Journal.html" flexregnskab.csv --kun-forskelle
node tools/interflex-compare.mjs flexregnskab.csv --fra 2026-11-01 --til 2026-11-30 --csv-ud sammenligning.csv
```

- **Month Journal** gemt fra InterFlex (Ctrl+S), eller det bogmærket henter, gemt som tekstfil. Flere måneder på én gang er fint.
- **flexregnskab.csv** (appens datafil): alene sammenlignes med den InterFlex-saldo, appen har gemt ved import. Sammen med en journal bruges kun dens indstillinger.
- Appen starter fra InterFlex' saldo ved udgangen af den første dag og regner derefter selv. Den bruger ikke InterFlex' saldo undervejs, sådan som appen gør efter en import.
- På dage med én stempling ind og ud bruges appens pauseregel, så en forkert regel bliver fundet. `--importpause` bruger InterFlex' pause på alle dage, som importen gør.
- `--pause6 30 --pausefra 6 --pause9 30` prøver en anden pauseregel. `--help` viser alle valg.

Scriptet læser funktionerne direkte fra `app/index.html`, så det regner som den version af appen, der ligger ved siden af. Hvis appens kode ændres, så scriptet ikke kan finde en funktion, siger det hvilken.

Afslutter med kode 0, når alle dage stemmer, og 1, når mindst én dag giver forskel.

Gem ikke dine InterFlex-sider eller rapporter i repoet. `.gitignore` holder `Month Journal*`, `*.csv` og HTML-filer i roden ude.
