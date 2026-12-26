# BR Rescisão Trabalhista

**Live site (pending GH publisher):** `https://peterkuo.github.io/br-rescisao/`

**Public directory:** `https://peterkuo.github.io/webApps/`

An offline-first Brazil CLT labor termination (*Rescisão Trabalhista*) calculator designed for phones, tablets, and desktops.

## Features
- **Four CLT Termination Types:** *Sem justa causa* (40% FGTS fine), *Pedido de demissão* (with/without 30-day notice deduction), *Acordo mútuo* (Art. 484-A: 50% notice, 20% FGTS fine, 80% withdrawal), and *Justa causa*.
- **Proportional Notice & Verbas:** Calculates *Aviso Prévio* under **Lei 12.506/2011** (30 days + 3 days per complete year, capped at 90 days), 13º proporcional and *Férias proporcionais + 1/3* using the CLT 15-day rule (including notice period projections when *indenizado*), and accrued *Férias vencidas + 1/3*.
- **2025–2026 INSS & IRRF Tables:** Switchable in **Help (`?`)** between 2026 (Lei 15.270/2025 R$ 5,000 IRRF exemption & transition reduction) and 2025 (Portaria MPS/MF nº 6) progressive brackets, keeping tax-exempt termination items (*férias indenizadas*, *aviso prévio indenizado*, FGTS fine) exempt.
- **Separate TRCT & FGTS View:** Clearly separates net TRCT cash payout from Caixa FGTS balance + termination fine and unemployment insurance eligibility.
- **Offline & Private:** Zero external runtime CDNs, zero data uploads, local-only calculation and state persistence (`localStorage`), plus a standalone `offline.html` snapshot (`Ctrl+S` / `⌘S`).

## Applicable Region & Disclaimer
Built strictly for **Brazil (`BR`)** CLT labor law. Calculations are local estimates based on 2025–2026 reference constants and do not constitute official legal, tax, or accounting advice. Always verify your official TRCT with HR, union, or a qualified specialist.

## Languages
- UI supports Portuguese (`pt`) and English (`en`), falling back to `en` when the browser's primary language is unsupported.

## Install to Home Screen
- **iPhone / iPad (Safari):** Share → Add to Home Screen → Add.
- **Android (Chrome):** ⋮ menu → Install / Add to Home screen.

## Privacy & Analytics
- All inputs and preferences stay on your device (`localStorage`).
- When visited online on the official GitHub Pages URL, a single anonymous page view is sent to GoatCounter without query parameters, inputs, or personal identifiers. Offline HTML files and local previews send nothing.

## Local Development & Verification
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## License
MIT License — Copyright (c) 2026 TaiOne.
