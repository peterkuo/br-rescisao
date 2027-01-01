/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.brRescisaoCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('br-rescisao: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "br-clt-rescisao-2026",
    region: "BR",
    taxYear: 2026,
    effectiveFrom: "2017-11-11",
    effectiveTo: "2026-12-31",
    reviewDue: "2027-01-15",
    authority: "Presidência da República (Planalto) — CLT, Lei nº 12.506/2011 & Lei nº 8.036/1990",
    officialUrl: "https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm",
    currency: "BRL",
    timeZone: "America/Sao_Paulo"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'br-rescisao-state-v2',
    mirrorV2: 'br-rescisao-mirror-v2',
    optIn: 'br-rescisao-optin-v2',
    optInGen: 'br-rescisao-optingen-v2',
    lang: 'br-rescisao-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "terminationType": "sem_justa_causa",
  "grossMonthlySalaryBrl": "4000.00",
  "completedYears": "5",
  "daysWorkedInMonth": "15",
  "months13th": "6",
  "monthsVacation": "6",
  "fgtsHistoricalBalanceBrl": "20000.00"
});

  const PRESETS = Object.freeze({
  "semJusta5y": {
    "terminationType": "sem_justa_causa",
    "grossMonthlySalaryBrl": "4000.00",
    "completedYears": "5",
    "daysWorkedInMonth": "15",
    "months13th": "6",
    "monthsVacation": "6",
    "fgtsHistoricalBalanceBrl": "20000.00"
  },
  "acordo5y": {
    "terminationType": "acordo_484a",
    "grossMonthlySalaryBrl": "4000.00",
    "completedYears": "5",
    "daysWorkedInMonth": "15",
    "months13th": "6",
    "monthsVacation": "6",
    "fgtsHistoricalBalanceBrl": "20000.00"
  },
  "pedido5y": {
    "terminationType": "pedido_demissao",
    "grossMonthlySalaryBrl": "4000.00",
    "completedYears": "5",
    "daysWorkedInMonth": "15",
    "months13th": "6",
    "monthsVacation": "6",
    "fgtsHistoricalBalanceBrl": "20000.00"
  },
  "justaCausa": {
    "terminationType": "justa_causa",
    "grossMonthlySalaryBrl": "4000.00",
    "completedYears": "5",
    "daysWorkedInMonth": "15",
    "months13th": "6",
    "monthsVacation": "6",
    "fgtsHistoricalBalanceBrl": "20000.00"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computeBrRescisao: evaluate,
    evaluateRuntimeWithDrafts
  });
});
