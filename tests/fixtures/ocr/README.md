# OCR evaluation samples

Three synthetic, high-contrast TextEdit screenshots provide fixed inputs, not a representative accuracy benchmark. The references are in `tests/e2e/ocr.spec.ts`; the German sample has both row-wise and column-wise references. No OCR algorithm changes are included.

Run after a fresh build:

```sh
npm run build
npx playwright test tests/e2e/ocr.spec.ts --grep "OCR evaluation" --workers=1 --reporter=json > /tmp/ocr-eval.json
```

Each test reports the reference, actual output, and character error rate (CER) and attaches the same JSON. CER is Levenshtein distance divided by reference length after Unicode NFC normalization, whitespace collapsing, and trimming. It is case and punctuation sensitive. The tests require a nonempty result but do not assert that known OCR errors are correct.

Baseline on main dc15e4a, Node 24.13.1, Playwright Chromium, macOS, fresh production build (2026-12-18):

| Sample             |  Row CER | Column CER | Observation                                                                        |
| ------------------ | -------: | ---------: | ---------------------------------------------------------------------------------- |
| French             |        0 |          — | Characters match after whitespace normalization; an extra blank line is ignored.   |
| German two columns |        0 |     0.6102 | Output is row-wise; column-wise reading order differs despite matching characters. |
| Ukrainian          | 0.046875 |          — | `ґ` became `г`; the em dash became two hyphens. Extra whitespace is ignored.       |

Compare raw `actual` text as well as CER when evaluating future changes. Results may vary by browser, OCR model, and environment; do not generalize these three examples.
