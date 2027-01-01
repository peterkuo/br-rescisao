'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "br-rescisao",
  "revision": "1.2.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "BR",
    "jurisdiction": "Brazil (CLT / Ministério do Trabalho e Emprego)",
    "taxYear": 2026,
    "effectiveFrom": "2017-11-11",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Presidência da República (Planalto) — CLT, Lei nº 12.506/2011 & Lei nº 8.036/1990",
    "officialUrl": "https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm",
    "checkedAt": "2027-01-01",
    "timeZone": "America/Sao_Paulo",
    "sources": [
      "Lei nº 12.506/2011 — Aviso Prévio Proporcional: 30 dias + 3 dias por ano completo de serviço até o máximo de 90 dias (https://www.planalto.gov.br/ccivil_03/leis/l12506.htm).",
      "CLT Decreto-Lei nº 5.452/1943 (Art. 477, Art. 484-A & Art. 146) — Rescisão trabalhista, acordo mútuo (50% aviso prévio indenizado, 20% multa FGTS, saque até 80%, sem Seguro-Desemprego) e férias proporcionais + 1/3 (https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm).",
      "Lei nº 8.036/1990 (Art. 18 & Art. 20) — FGTS, multa rescisória de 40% na dispensa sem justa causa e movimentação da conta vinculada (https://www.planalto.gov.br/ccivil_03/leis/l8036consol.htm)."
    ],
    "exclusions": [
      "Does not deduct INSS or IRRF payroll withholdings on taxable verbas (saldo de salário and 13º salário) or model prior-period accrued vacations (férias vencidas).",
      "Does not model collective bargaining (CCT/ACT) additions, overtime averages, night-shift differentials, or unworked-notice employee deductions on resignation."
    ],
    "assumptions": [
      "All BRL amounts are computed in exact integer centavos with HALF_UP rounding.",
      "FGTS dismissal fine (40% on sem_justa_causa, 20% on acordo_484a, 0% on pedido_demissao/justa_causa) is applied strictly to fgtsHistoricalBalanceBrl without adding termination-month FGTS deposits.",
      "Proportional notice under Lei 12.506/2011 (min(90, 30 + 3 * completedYears)) applies to sem_justa_causa (100% indemnified) and acordo_484a (50% indemnified); pedido_demissao shows fixed 30 days (R$ 0.00 indemnified) and justa_causa shows 0 days."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "br-clt-rescisao-2026",
      "from": "2017-11-11",
      "toExclusive": "2027-01-01",
      "paramsRef": "br2026"
    }
  ],
  "format": {
    "currency": "BRL",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "terminationType",
      "type": "enum",
      "options": [
        "sem_justa_causa",
        "acordo_484a",
        "pedido_demissao",
        "justa_causa"
      ],
      "default": "sem_justa_causa",
      "privacy": "private",
      "required": true
    },
    {
      "id": "grossMonthlySalaryBrl",
      "type": "money",
      "min": "1",
      "max": "100000000",
      "default": "4000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "completedYears",
      "type": "integer",
      "min": "0",
      "max": "50",
      "default": "5",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "daysWorkedInMonth",
      "type": "integer",
      "min": "0",
      "max": "30",
      "default": "15",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "months13th",
      "type": "integer",
      "min": "0",
      "max": "12",
      "default": "6",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "monthsVacation",
      "type": "integer",
      "min": "0",
      "max": "12",
      "default": "6",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "fgtsHistoricalBalanceBrl",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "20000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "br2026": {
      "zero": "0",
      "one": "1",
      "three": "3",
      "twelve": "12",
      "thirty": "30",
      "sixty": "60",
      "eighty": "80",
      "ninety": "90",
      "hundred": "100",
      "validTermTable": {
        "sem_justa_causa": "1",
        "acordo_484a": "1",
        "pedido_demissao": "1",
        "justa_causa": "1"
      },
      "isSemJustaTable": {
        "sem_justa_causa": "1",
        "acordo_484a": "0",
        "pedido_demissao": "0",
        "justa_causa": "0"
      },
      "isAcordoTable": {
        "sem_justa_causa": "0",
        "acordo_484a": "1",
        "pedido_demissao": "0",
        "justa_causa": "0"
      },
      "isPedidoTable": {
        "sem_justa_causa": "0",
        "acordo_484a": "0",
        "pedido_demissao": "1",
        "justa_causa": "0"
      },
      "isJustaTable": {
        "sem_justa_causa": "0",
        "acordo_484a": "0",
        "pedido_demissao": "0",
        "justa_causa": "1"
      },
      "fgtsFineRatePctTable": {
        "sem_justa_causa": "40",
        "acordo_484a": "20",
        "pedido_demissao": "0",
        "justa_causa": "0"
      }
    }
  },
  "nodes": [
    {
      "id": "termValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validTermTable",
        "$in.terminationType"
      ]
    },
    {
      "id": "guardTerm",
      "op": "round.clamp",
      "args": [
        "$n.termValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "terminationType"
    },
    {
      "id": "guardSalary",
      "op": "round.clamp",
      "args": [
        "$in.grossMonthlySalaryBrl"
      ],
      "hardMin": "1",
      "hardMax": "100000000",
      "errorField": "grossMonthlySalaryBrl"
    },
    {
      "id": "guardYears",
      "op": "round.clamp",
      "args": [
        "$in.completedYears"
      ],
      "hardMin": "0",
      "hardMax": "50",
      "errorField": "completedYears"
    },
    {
      "id": "guardDays",
      "op": "round.clamp",
      "args": [
        "$in.daysWorkedInMonth"
      ],
      "hardMin": "0",
      "hardMax": "30",
      "errorField": "daysWorkedInMonth"
    },
    {
      "id": "guardM13",
      "op": "round.clamp",
      "args": [
        "$in.months13th"
      ],
      "hardMin": "0",
      "hardMax": "12",
      "errorField": "months13th"
    },
    {
      "id": "guardMVac",
      "op": "round.clamp",
      "args": [
        "$in.monthsVacation"
      ],
      "hardMin": "0",
      "hardMax": "12",
      "errorField": "monthsVacation"
    },
    {
      "id": "guardFgts",
      "op": "round.clamp",
      "args": [
        "$in.fgtsHistoricalBalanceBrl"
      ],
      "hardMin": "0",
      "hardMax": "100000000",
      "errorField": "fgtsHistoricalBalanceBrl"
    },
    {
      "id": "zeroVal",
      "op": "math.add",
      "args": [
        "$p.zero",
        "$p.zero"
      ]
    },
    {
      "id": "thirtyVal",
      "op": "math.add",
      "args": [
        "$p.thirty",
        "$p.zero"
      ]
    },
    {
      "id": "isSemJustaNum",
      "op": "lookup.exact",
      "args": [
        "$p.isSemJustaTable",
        "$in.terminationType"
      ],
      "requires": [
        "$n.guardTerm"
      ]
    },
    {
      "id": "isSemJusta",
      "op": "logic.eq",
      "args": [
        "$n.isSemJustaNum",
        "$p.one"
      ]
    },
    {
      "id": "isAcordoNum",
      "op": "lookup.exact",
      "args": [
        "$p.isAcordoTable",
        "$in.terminationType"
      ],
      "requires": [
        "$n.guardTerm"
      ]
    },
    {
      "id": "isAcordo",
      "op": "logic.eq",
      "args": [
        "$n.isAcordoNum",
        "$p.one"
      ]
    },
    {
      "id": "isPedidoNum",
      "op": "lookup.exact",
      "args": [
        "$p.isPedidoTable",
        "$in.terminationType"
      ],
      "requires": [
        "$n.guardTerm"
      ]
    },
    {
      "id": "isPedido",
      "op": "logic.eq",
      "args": [
        "$n.isPedidoNum",
        "$p.one"
      ]
    },
    {
      "id": "isJustaNum",
      "op": "lookup.exact",
      "args": [
        "$p.isJustaTable",
        "$in.terminationType"
      ],
      "requires": [
        "$n.guardTerm"
      ]
    },
    {
      "id": "isJusta",
      "op": "logic.eq",
      "args": [
        "$n.isJustaNum",
        "$p.one"
      ]
    },
    {
      "id": "hasProportionalNotice",
      "op": "logic.or",
      "args": [
        "$n.isSemJusta",
        "$n.isAcordo"
      ]
    },
    {
      "id": "extraNoticeDays",
      "op": "math.mul",
      "args": [
        "$in.completedYears",
        "$p.three"
      ],
      "requires": [
        "$n.guardYears"
      ]
    },
    {
      "id": "rawPropNoticeDays",
      "op": "math.add",
      "args": [
        "$p.thirty",
        "$n.extraNoticeDays"
      ]
    },
    {
      "id": "cappedPropNoticeDays",
      "op": "math.min",
      "args": [
        "$n.rawPropNoticeDays",
        "$p.ninety"
      ]
    },
    {
      "id": "nonPropNoticeDays",
      "op": "logic.if",
      "args": [
        "$n.isPedido",
        "$n.thirtyVal",
        "$n.zeroVal"
      ]
    },
    {
      "id": "noticeDays",
      "op": "logic.if",
      "args": [
        "$n.hasProportionalNotice",
        "$n.cappedPropNoticeDays",
        "$n.nonPropNoticeDays"
      ]
    },
    {
      "id": "fullNoticePayBrl",
      "op": "math.mulDivRound",
      "args": [
        "$in.grossMonthlySalaryBrl",
        "$n.noticeDays",
        "$p.thirty"
      ],
      "requires": [
        "$n.guardSalary"
      ]
    },
    {
      "id": "halfNoticePayBrl",
      "op": "math.mulDivRound",
      "args": [
        "$in.grossMonthlySalaryBrl",
        "$n.noticeDays",
        "$p.sixty"
      ],
      "requires": [
        "$n.guardSalary"
      ]
    },
    {
      "id": "acordoOrZeroNoticePay",
      "op": "logic.if",
      "args": [
        "$n.isAcordo",
        "$n.halfNoticePayBrl",
        "$n.zeroVal"
      ]
    },
    {
      "id": "noticePayBrl",
      "op": "logic.if",
      "args": [
        "$n.isSemJusta",
        "$n.fullNoticePayBrl",
        "$n.acordoOrZeroNoticePay"
      ]
    },
    {
      "id": "salaryBalanceBrl",
      "op": "math.mulDivRound",
      "args": [
        "$in.grossMonthlySalaryBrl",
        "$in.daysWorkedInMonth",
        "$p.thirty"
      ],
      "requires": [
        "$n.guardSalary",
        "$n.guardDays"
      ]
    },
    {
      "id": "rawThirteenthBrl",
      "op": "math.mulDivRound",
      "args": [
        "$in.grossMonthlySalaryBrl",
        "$in.months13th",
        "$p.twelve"
      ],
      "requires": [
        "$n.guardSalary",
        "$n.guardM13"
      ]
    },
    {
      "id": "thirteenthPropBrl",
      "op": "logic.if",
      "args": [
        "$n.isJusta",
        "$n.zeroVal",
        "$n.rawThirteenthBrl"
      ]
    },
    {
      "id": "rawVacBaseBrl",
      "op": "math.mulDivRound",
      "args": [
        "$in.grossMonthlySalaryBrl",
        "$in.monthsVacation",
        "$p.twelve"
      ],
      "requires": [
        "$n.guardSalary",
        "$n.guardMVac"
      ]
    },
    {
      "id": "vacationPropBaseBrl",
      "op": "logic.if",
      "args": [
        "$n.isJusta",
        "$n.zeroVal",
        "$n.rawVacBaseBrl"
      ]
    },
    {
      "id": "rawVacOneThirdBrl",
      "op": "math.divRound",
      "args": [
        "$n.vacationPropBaseBrl",
        "$p.three"
      ]
    },
    {
      "id": "vacationOneThirdBrl",
      "op": "logic.if",
      "args": [
        "$n.isJusta",
        "$n.zeroVal",
        "$n.rawVacOneThirdBrl"
      ]
    },
    {
      "id": "vacationTotalBrl",
      "op": "math.add",
      "args": [
        "$n.vacationPropBaseBrl",
        "$n.vacationOneThirdBrl"
      ]
    },
    {
      "id": "subTrct1",
      "op": "math.add",
      "args": [
        "$n.salaryBalanceBrl",
        "$n.noticePayBrl"
      ]
    },
    {
      "id": "subTrct2",
      "op": "math.add",
      "args": [
        "$n.thirteenthPropBrl",
        "$n.vacationTotalBrl"
      ]
    },
    {
      "id": "grossTrctBrl",
      "op": "math.add",
      "args": [
        "$n.subTrct1",
        "$n.subTrct2"
      ]
    },
    {
      "id": "fgtsFineRatePctRaw",
      "op": "lookup.exact",
      "args": [
        "$p.fgtsFineRatePctTable",
        "$in.terminationType"
      ],
      "requires": [
        "$n.guardTerm"
      ]
    },
    {
      "id": "fgtsFineRatePct",
      "op": "math.add",
      "args": [
        "$n.fgtsFineRatePctRaw",
        "$p.zero"
      ]
    },
    {
      "id": "fgtsFineBrl",
      "op": "math.mulDivRound",
      "args": [
        "$in.fgtsHistoricalBalanceBrl",
        "$n.fgtsFineRatePct",
        "$p.hundred"
      ],
      "requires": [
        "$n.guardFgts"
      ]
    },
    {
      "id": "fgtsTotalWithFineBrl",
      "op": "math.add",
      "args": [
        "$in.fgtsHistoricalBalanceBrl",
        "$n.fgtsFineBrl"
      ],
      "requires": [
        "$n.guardFgts"
      ]
    },
    {
      "id": "fgtsAcordo80Brl",
      "op": "math.mulDivRound",
      "args": [
        "$n.fgtsTotalWithFineBrl",
        "$p.eighty",
        "$p.hundred"
      ]
    },
    {
      "id": "fgtsAcordoOrZeroBrl",
      "op": "logic.if",
      "args": [
        "$n.isAcordo",
        "$n.fgtsAcordo80Brl",
        "$n.zeroVal"
      ]
    },
    {
      "id": "fgtsWithdrawableBrl",
      "op": "logic.if",
      "args": [
        "$n.isSemJusta",
        "$n.fgtsTotalWithFineBrl",
        "$n.fgtsAcordoOrZeroBrl"
      ]
    },
    {
      "id": "totalCombinedBrl",
      "op": "math.add",
      "args": [
        "$n.grossTrctBrl",
        "$n.fgtsWithdrawableBrl"
      ]
    },
    {
      "id": "unemploymentEligible",
      "op": "logic.eq",
      "args": [
        "$n.isSemJustaNum",
        "$p.one"
      ]
    }
  ],
  "outputs": [
    {
      "id": "totalCombinedBrl",
      "ref": "$n.totalCombinedBrl",
      "type": "money",
      "primary": true
    },
    {
      "id": "grossTrctBrl",
      "ref": "$n.grossTrctBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "noticeDays",
      "ref": "$n.noticeDays",
      "type": "integer",
      "primary": false
    },
    {
      "id": "noticePayBrl",
      "ref": "$n.noticePayBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "salaryBalanceBrl",
      "ref": "$n.salaryBalanceBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "thirteenthPropBrl",
      "ref": "$n.thirteenthPropBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "vacationPropBaseBrl",
      "ref": "$n.vacationPropBaseBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "vacationOneThirdBrl",
      "ref": "$n.vacationOneThirdBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "vacationTotalBrl",
      "ref": "$n.vacationTotalBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "fgtsFineRatePct",
      "ref": "$n.fgtsFineRatePct",
      "type": "integer",
      "primary": false
    },
    {
      "id": "fgtsFineBrl",
      "ref": "$n.fgtsFineBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "fgtsWithdrawableBrl",
      "ref": "$n.fgtsWithdrawableBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "unemploymentEligible",
      "ref": "$n.unemploymentEligible",
      "type": "boolean",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
