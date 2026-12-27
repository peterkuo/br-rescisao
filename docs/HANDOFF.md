# br-rescisao 接手紀錄

## 專案定位與地區標記
- **產品名稱**：BR Rescisão Trabalhista（中文：巴西離職結算 Rescisão）
- **Slug / 預期 Repo**：`br-rescisao` / `peterkuo/br-rescisao`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`BR`**（Brazil；公開清單 `webApps` 標記 `data-region="BR"`）。
- **語系政策**：Beta 期產品內文 UI 支援 `pt` + `en`（其餘首選語系自動回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並註明適用巴西（Brazil / BR）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。

## 核心功能與法規常數（2025–2026）
- 支援四種巴西 CLT 離職情境：`Sem justa causa`、`Pedido de demissão`、`Acordo mútuo`（Art. 484-A）、`Justa causa`。
- 依 **Lei 12.506/2011** 計算 *Aviso Prévio*（30 天＋每年滿 1 年加 3 天，上限 90 天），依 15 天門檻計算 *13º proporcional* 與 *Férias proporcionais + 1/3*（含 *indenizado* 預告期投射之 *avos*），並支援 *Férias vencidas*、IRRF 扶養人數及手動／自動 8% 預估 FGTS 餘額與 40%／20% 罰金。
- 內建可切換之 **2026（Lei 15.270/2025 R$ 5.000 免稅及過渡減免）** 與 **2025（Portaria MPS/MF nº 6）** 累進 INSS／IRRF 稅表，並正確區分免稅項目（*férias indenizadas*、*aviso prévio indenizado*、FGTS 罰金）。
- 雙導流合規：`#share` 位於「？」彈窗頂端（R053）、`#moreApps` 與 `#feedback` 位於「？」彈窗底部；`offline.html` 保留並列入精確白名單。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並建置零 CDN 單檔 `offline.html`。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs br-rescisao --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs br-rescisao
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **目前狀態**：**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（依 GH 單線發布解耦規範，本機開發對話已完成獨立 Git 初始化、乾淨提交與 Local 清單登記，不執行 `gh repo create` 或 `git push`）。
- **預計 GitHub 儲存庫**：`https://github.com/peterkuo/br-rescisao`（Public，主分支 `main`）
- **預計 Pages 正式網址**：`https://peterkuo.github.io/br-rescisao/`（`main` `/` 根目錄部署）
- **公開清單標記規格**：`data-region="BR"`、`Beta` 標籤、18 語系名稱見 `tools/directory-names.json`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`192.png`、`512.png`）
- `node tools/prepare-preview.mjs`：PASS（`Preview v001`，同步建置 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` CLT 30+3d/yr 上限 90d、15 日規則、Acordo 50%/20%/80%、2025/2026 INSS+IRRF 單元測試、`(A)` 類 `pt`+`en` 回退、18 語 `directory-names.json`、`#moreApps`/`#feedback` 離線白名單與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs br-rescisao --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs br-rescisao`（含 `concurrency-gate` 槽位保護）：PASS（5/5 gates）
- 無頭 Edge 深度互動檢查（`1280x800` 與 `390x844`、全可見控件 `elementFromPoint` Hit-Test 與手機 ≥ 44×44px、`?lang=pt`、Reset + Undo、`?` 彈窗 `#share`/`#moreApps`、`file://offline.html`）：PASS

## 已知限制與下一步
- 實際 TRCT 金額可能因企業集體勞資協議（CCT/ACT）、加班費、夜班津貼或預扣差異而有所不同，僅供本機試算參考。
- 下一步：由「GH 發布員」依序執行 `gh repo create`、推送 `main`、啟用 GitHub Pages、線上驗收並投遞 `directory-queue`（標記 `data-region="BR"` 與 `Beta`）；日後轉正前可補齊 5 角色黑盒假人驗貨（Persona QA）與全 18 語系（若無豁免）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T01:22:38.620Z
- **GitHub 儲存庫**：https://github.com/peterkuo/br-rescisao（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/br-rescisao/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs br-rescisao --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
