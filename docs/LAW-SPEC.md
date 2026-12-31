# LAW-SPEC: Brazil CLT Severance Termination (Rescisão — Aviso Prévio & Multa FGTS) (`br-rescisao`)

## 1. Metadata & Effective Window
- **App Slug**: `br-rescisao`
- **Jurisdiction**: Brazil (BR — CLT / Ministério do Trabalho e Emprego)
- **Statute / Scheme**: Law No. 12,506/2011 (Proportional Notice: 30 Days + 3 Days/Year, Max 90 Days), CLT Art. 484-A (Mutual Agreement 20% Fine), & Law No. 8,036/1990 (40% FGTS Dismissal Fine)
- **Active Law Window**: `2017-11-11` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: BRL (R$); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Presidência da República (Planalto) | Lei nº 12.506/2011 (Aviso Prévio Proporcional: 30 Dias + 3 Dias por Ano até 90 Dias) | https://www.planalto.gov.br/ccivil_03/leis/l12506.htm |
| S2 | Presidência da República (Planalto) | CLT Decreto-Lei nº 5.452/1943 (Art. 477 e 484-A — Rescisão e Multa FGTS 40% / 20%) | https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `grossMonthlySalaryBrl` | number | `> 0` | `4000` | Employee's last gross monthly salary in BRL. |
| `completedYears` | integer | `>= 0` | `5` | Completed years of continuous service with the employer. |
| `terminationType` | enum | `sem_justa_causa` \| `acordo_484a` \| `pedido_demissao` \| `justa_causa` | `sem_justa_causa` | Termination ground controlling proportional notice and FGTS penalty rate. |
| `fgtsHistoricalBalanceBrl` | number | `>= 0` | `20000` | Total historical FGTS deposits for contract (used as base for 40% / 20% fine). |

### 3.2 Core Statutory Constants (2026, S1, S2)
1. **Proportional Notice Days (Lei 12.506/2011, S1)**:
   - Dismissal without just cause (`sem_justa_causa`): `min(90, 30 + 3 * completedYears)` days.
   - Resignation (`pedido_demissao`): fixed `30` days (no +3d/yr addition).
   - Just cause (`justa_causa`): `0` days.
2. **FGTS Dismissal Fine (S2)**:
   - `sem_justa_causa`: **`40%`** (`fgtsHistoricalBalanceBrl * 0.40`).
   - `acordo_484a` (Mutual Agreement): **`20%`** (`fgtsHistoricalBalanceBrl * 0.20`) and 50% of indemnified notice.
   - `pedido_demissao` or `justa_causa`: **`0%`**.

### 3.3 Exact Calculation Algorithm
```text
noticeDays = (terminationType == 'sem_justa_causa' or terminationType == 'acordo_484a') ? min(90, 30 + 3 * completedYears) : (terminationType == 'pedido_demissao' ? 30 : 0)
fgtsFineRate = (terminationType == 'sem_justa_causa') ? 0.40 : (terminationType == 'acordo_484a' ? 0.20 : 0)
fgtsFineBrl = round2(fgtsHistoricalBalanceBrl * fgtsFineRate)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (0 completed yrs, sem justa causa -> 30 days notice)**: `completedYears=0, terminationType=sem_justa_causa, noticeDays=30` (S1).
2. **Case 2 (5 completed yrs, sem justa causa -> 30 + 15 = 45 days notice)**: `completedYears=5, terminationType=sem_justa_causa, noticeDays=45` (S1).
3. **Case 3 (25 completed yrs, sem justa causa -> capped at 90 days notice)**: `completedYears=25, terminationType=sem_justa_causa, noticeDays=90` (S1).
4. **Case 4 (Sem justa causa, FGTS R$20,000 -> 40% fine = R$8,000.00)**: `terminationType=sem_justa_causa, fgtsHistoricalBalanceBrl=20000, fgtsFineBrl=8000` (S2).
5. **Case 5 (Acordo Art. 484-A, FGTS R$20,000 -> 20% fine = R$4,000.00)**: `terminationType=acordo_484a, fgtsHistoricalBalanceBrl=20000, fgtsFineBrl=4000` (S2).

## 5. Uncertainties & Open Questions
- Runtime audit (`MISMATCH`, `MED`): `calc.js` (lines 252-265) adds `fgtsMesRescisao` (8% of termination-month verbas) onto `fgtsManual` before applying 40%/20%, causing Cases 4-5 to exceed `R$8,000`/`R$4,000`, and displays `30+3d/yr` notice on `pedidoDemissao`/`justaCausa` instead of `30d`/`0d`.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Brazil CLT rescisão proportional notice (Lei 12.506/11: 30+3d/yr max 90d) and FGTS penalty (40% / 20% Art. 484-A / 0%) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `implementation-bug` | R0 runtime audit found MISMATCH (MED): calc.js adds fgtsMesRescisao onto fgtsManual inflating Cases 4-5 fines above R$8,000/R$4,000, and displays 30+3d/yr notice on pedidoDemissao/justaCausa instead of 30d/0d. | S1, S2 |
