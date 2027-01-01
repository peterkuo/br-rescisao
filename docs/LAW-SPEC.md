# LAW-SPEC: Brazil CLT Severance Termination (Rescisão — Aviso Prévio & Multa FGTS) (`br-rescisao`)

## 1. Metadata & Effective Window
- **App Slug**: `br-rescisao`
- **Jurisdiction**: Brazil (BR — CLT / Ministério do Trabalho e Emprego)
- **Statute / Scheme**: Law No. 12,506/2011 (Proportional Notice: 30 Days + 3 Days/Year, Max 90 Days), CLT Art. 484-A (Mutual Agreement 20% Fine & 50% Notice), Law No. 8,036/1990 (40% FGTS Dismissal Fine), CLT Art. 64 & 146, Law No. 4,090/1962, & CF/88 Art. 7º XVII (+1/3 Vacation Bonus)
- **Active Law Window**: `2017-11-11` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: BRL (R$); rounded half-up to 2 decimal places (`HALF_UP` integer centavos).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Presidência da República (Planalto) | Lei nº 12.506/2011 (Aviso Prévio Proporcional: 30 Dias + 3 Dias por Ano até 90 Dias) | https://www.planalto.gov.br/ccivil_03/leis/l12506.htm |
| S2 | Presidência da República (Planalto) | CLT Decreto-Lei nº 5.452/1943 (Art. 477 e 484-A — Rescisão, Acordo Mútuo 50% Aviso / 20% FGTS e Férias) | https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm |
| S3 | Presidência da República (Planalto) | Lei nº 8.036/1990 (Art. 18 e Art. 20 — FGTS, Multa Rescisória 40% e Saque 80% no Acordo) | https://www.planalto.gov.br/ccivil_03/leis/l8036consol.htm |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `terminationType` | enum | `sem_justa_causa` \| `acordo_484a` \| `pedido_demissao` \| `justa_causa` | `sem_justa_causa` | Termination ground controlling proportional notice, 13th/vacation eligibility, FGTS penalty rate, and unemployment insurance. |
| `grossMonthlySalaryBrl` | money (BRL) | `0.01`..`1000000.00` (`> 0`) | `4000.00` | Employee's last gross monthly salary in BRL (strict ungrouped, <= 2 decimal places). |
| `completedYears` | integer | `0`..`50` | `5` | Completed years of continuous service with the employer (for Lei 12.506/2011 proportional notice). |
| `daysWorkedInMonth` | integer | `0`..`30` | `15` | Days worked in the termination month (CLT Art. 64 30-day divisor for *Saldo de Salário*). |
| `months13th` | integer | `0`..`12` | `6` | Proportional *13º salário* avos earned in the termination year (`0`..`12`; forfeited on `justa_causa`). |
| `monthsVacation` | integer | `0`..`12` | `6` | Proportional *Férias proporcionais* avos (`0`..`12`; paid with constitutional `+1/3`; forfeited on `justa_causa`). |
| `fgtsHistoricalBalanceBrl` | money (BRL) | `0.00`..`1000000.00` (`>= 0`) | `20000.00` | Total historical FGTS deposits for the contract (exact base for 40% / 20% fine; termination-month FGTS is NOT added onto this base). |

### 3.2 Core Statutory Constants (2026, S1, S2, S3)
1. **Proportional Notice Days (Lei 12.506/2011, S1)**:
   - Dismissal without just cause (`sem_justa_causa`) & Mutual agreement (`acordo_484a`): `min(90, 30 + 3 * completedYears)` days.
   - Resignation (`pedido_demissao`): fixed `30` days (no `+3d/yr` addition).
   - Just cause (`justa_causa`): `0` days.
2. **Indemnified Notice Pay (S1, S2)**:
   - `sem_justa_causa`: `100%` of proportional notice (`round2(grossMonthlySalaryBrl * noticeDays / 30)`).
   - `acordo_484a` (CLT Art. 484-A, I, "a"): `50%` of indemnified proportional notice (`round2(grossMonthlySalaryBrl * noticeDays / 60)`).
   - `pedido_demissao` or `justa_causa`: `R$ 0.00`.
3. **Core TRCT Gross Earnings (*Verbas Rescisórias*, S2)**:
   - *Saldo de Salário*: `round2(grossMonthlySalaryBrl * daysWorkedInMonth / 30)` (all termination types).
   - *13º Salário Proporcional* (Lei 4.090/1962): `round2(grossMonthlySalaryBrl * months13th / 12)` (`0` on `justa_causa`).
   - *Férias Proporcionais + 1/3* (CLT Art. 146 & CF Art. 7º XVII): `vacationPropBaseBrl = round2(grossMonthlySalaryBrl * monthsVacation / 12)`, `vacationOneThirdBrl = round2(vacationPropBaseBrl / 3)`, `vacationTotalBrl = vacationPropBaseBrl + vacationOneThirdBrl` (`0` on `justa_causa`).
   - *Total Bruto TRCT*: `salaryBalanceBrl + noticePayBrl + thirteenthPropBrl + vacationTotalBrl`.
4. **FGTS Dismissal Fine & Withdrawal (Lei 8.036/1990 & CLT Art. 484-A, S2, S3)**:
   - `sem_justa_causa`: **`40%`** fine (`round2(fgtsHistoricalBalanceBrl * 0.40)`), **100%** withdrawal of balance + fine (`fgtsHistoricalBalanceBrl + fgtsFineBrl`), eligible for *Seguro-Desemprego*.
   - `acordo_484a` (Mutual Agreement): **`20%`** fine (`round2(fgtsHistoricalBalanceBrl * 0.20)`), **80%** withdrawal of total FGTS account + fine (`round2((fgtsHistoricalBalanceBrl + fgtsFineBrl) * 0.80)`), NOT eligible for *Seguro-Desemprego* (Art. 484-A §2º).
   - `pedido_demissao` or `justa_causa`: **`0%`** fine, **`0%`** FGTS withdrawal, NOT eligible for *Seguro-Desemprego*.

### 3.3 Exact Calculation Algorithm
```text
noticeDays = (terminationType in ['sem_justa_causa', 'acordo_484a']) ? min(90, 30 + 3 * completedYears) : (terminationType == 'pedido_demissao' ? 30 : 0)
noticePayBrl = (terminationType == 'sem_justa_causa') ? round2(grossMonthlySalaryBrl * noticeDays / 30) : (terminationType == 'acordo_484a' ? round2(grossMonthlySalaryBrl * noticeDays / 60) : 0)
salaryBalanceBrl = round2(grossMonthlySalaryBrl * daysWorkedInMonth / 30)
thirteenthPropBrl = (terminationType == 'justa_causa') ? 0 : round2(grossMonthlySalaryBrl * months13th / 12)
vacationPropBaseBrl = (terminationType == 'justa_causa') ? 0 : round2(grossMonthlySalaryBrl * monthsVacation / 12)
vacationOneThirdBrl = (terminationType == 'justa_causa') ? 0 : round2(vacationPropBaseBrl / 3)
vacationTotalBrl = vacationPropBaseBrl + vacationOneThirdBrl
grossTrctBrl = salaryBalanceBrl + noticePayBrl + thirteenthPropBrl + vacationTotalBrl
fgtsFineRatePct = (terminationType == 'sem_justa_causa') ? 40 : (terminationType == 'acordo_484a' ? 20 : 0)
fgtsFineBrl = round2(fgtsHistoricalBalanceBrl * fgtsFineRatePct / 100)
fgtsWithdrawableBrl = (terminationType == 'sem_justa_causa') ? (fgtsHistoricalBalanceBrl + fgtsFineBrl) : (terminationType == 'acordo_484a' ? round2((fgtsHistoricalBalanceBrl + fgtsFineBrl) * 80 / 100) : 0)
totalCombinedBrl = grossTrctBrl + fgtsWithdrawableBrl
unemploymentEligible = (terminationType == 'sem_justa_causa')
```

## 4. Independent Ground-Truth Spot Checks (7 Cases)
1. **Case 1 (0 completed yrs, sem justa causa -> 30 days notice)**: `completedYears=0, terminationType=sem_justa_causa -> noticeDays=30, noticePayBrl=4000.00` (S1).
2. **Case 2 (5 completed yrs, sem justa causa -> 30 + 15 = 45 days notice)**: `completedYears=5, terminationType=sem_justa_causa -> noticeDays=45, noticePayBrl=6000.00` (S1).
3. **Case 3 (25 completed yrs, sem justa causa -> capped at 90 days notice)**: `completedYears=25, terminationType=sem_justa_causa -> noticeDays=90, noticePayBrl=12000.00` (S1).
4. **Case 4 (Sem justa causa, FGTS R$20,000 -> 40% fine = R$8,000.00)**: `terminationType=sem_justa_causa, fgtsHistoricalBalanceBrl=20000.00 -> fgtsFineBrl=8000.00, fgtsWithdrawableBrl=28000.00` (S2, S3).
5. **Case 5 (Acordo Art. 484-A, 5 yrs, FGTS R$20,000 -> 20% fine = R$4,000.00 & half notice = R$3,000.00)**: `terminationType=acordo_484a, completedYears=5, fgtsHistoricalBalanceBrl=20000.00 -> noticeDays=45, noticePayBrl=3000.00, fgtsFineBrl=4000.00, fgtsWithdrawableBrl=19200.00` (S2, S3).
6. **Case 6 (Pedido de demissão, 5 yrs, FGTS R$20,000 -> fixed 30d notice, R$0 fine)**: `terminationType=pedido_demissao, completedYears=5, fgtsHistoricalBalanceBrl=20000.00 -> noticeDays=30, noticePayBrl=0.00, fgtsFineBrl=0.00, fgtsWithdrawableBrl=0.00` (S1, S2).
7. **Case 7 (Justa causa, 5 yrs -> 0d notice, 0 13th/vacation, 0% FGTS fine, only Saldo de Salário)**: `terminationType=justa_causa, completedYears=5, daysWorkedInMonth=15 -> noticeDays=0, salaryBalanceBrl=2000.00, thirteenthPropBrl=0.00, vacationTotalBrl=0.00, grossTrctBrl=2000.00, fgtsFineBrl=0.00` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Brazil CLT rescisão proportional notice (Lei 12.506/11: 30+3d/yr max 90d) and FGTS penalty (40% / 20% Art. 484-A / 0%) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `implementation-bug` | R0 runtime audit found MISMATCH (MED): calc.js adds fgtsMesRescisao onto fgtsManual inflating Cases 4-5 fines above R$8,000/R$4,000, and displays 30+3d/yr notice on pedidoDemissao/justaCausa instead of 30d/0d. | S1, S2 |
| 2027-01-01 | antigravity-t2-upgrade | `verified-enacted-in-force` | Upgraded `br-rescisao` to `calculator-kit v1.2` (`v003`), fixed FGTS fine base (strictly `fgtsHistoricalBalanceBrl`) and resignation/just-cause notice days (`30d`/`0d`), verified 34 independent hand-calculated Oracles + 7 LAW-SPEC spot checks, promoted to `R0-VERIFIED`. | S1, S2, S3 |
