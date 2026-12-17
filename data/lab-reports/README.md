# Lab reports

Put one laboratory report per product here, named by product ID:

```
P01.pdf  P02.pdf  P03.pdf  …  P10.pdf
```

Images (`.jpg`, `.png`) are fine too; keep the same name, for example `P04.jpg`.

After adding a report, update `labReport.reportNumber` for that product in `../products.json` and set
`isDemoNumber` to `false`. The ingest step reads these files to cross-check the stone details.
