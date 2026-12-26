'use strict';

// Brazil CLT Rescisão Trabalhista calculation engine (2025–2026 official constants).
// Pure functions with zero DOM/network dependencies; safe for Node unit tests and browser use.

const TERMINATION_TYPES = Object.freeze(['semJustaCausa', 'pedidoDemissao', 'acordo', 'justaCausa']);
const AVISO_MODES = Object.freeze(['indenizado', 'trabalhado', 'naoCumprido']);
const TAX_TABLES = Object.freeze(['2026', '2025']);

const DEFAULT_CONFIG = Object.freeze({
  tipo: 'semJustaCausa',
  aviso: 'indenizado',
  salario: 3500,
  admissao: '2023-06-05',
  demissao: '2026-03-18',
  feriasVencidas: 0,
  dependentes: 0,
  fgtsManual: null,
  taxTable: '2026'
});

const INSS_TABLES = {
  '2025': [
    { limit: 1518.00, rate: 0.075 },
    { limit: 2793.88, rate: 0.09 },
    { limit: 4190.83, rate: 0.12 },
    { limit: 8157.41, rate: 0.14 }
  ],
  '2026': [
    { limit: 1621.00, rate: 0.075 },
    { limit: 2902.84, rate: 0.09 },
    { limit: 4354.27, rate: 0.12 },
    { limit: 8475.55, rate: 0.14 }
  ]
};

const IRRF_DEP_DEDUCTION = 189.59;
const IRRF_SIMPLIFIED_DEDUCTION = 607.20;

function round2(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

function clamp(n, lo, hi) {
  return Math.min(hi, Math.max(lo, n));
}

function daysInMonth(year, month1to12) {
  return new Date(Date.UTC(year, month1to12, 0)).getUTCDate();
}

function parseYmd(str, fallback) {
  const s = typeof str === 'string' ? str.trim() : '';
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return parseYmd(fallback, '2026-03-18');
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (y < 1970 || y > 2100 || mo < 1 || mo > 12 || d < 1 || d > daysInMonth(y, mo)) {
    return parseYmd(fallback, '2026-03-18');
  }
  return { y, m: mo, d, iso: s, ms: Date.UTC(y, mo - 1, d) };
}

function normalizeConfig(raw = {}) {
  const tipo = TERMINATION_TYPES.includes(raw.tipo) ? raw.tipo : DEFAULT_CONFIG.tipo;
  let aviso = AVISO_MODES.includes(raw.aviso) ? raw.aviso : DEFAULT_CONFIG.aviso;
  if (tipo === 'semJustaCausa' || tipo === 'acordo') {
    if (aviso === 'naoCumprido') aviso = 'indenizado';
  } else if (tipo === 'pedidoDemissao') {
    if (aviso === 'indenizado') aviso = 'naoCumprido';
  } else {
    aviso = 'trabalhado';
  }

  const salarioRaw = Number(raw.salario);
  const salario = Number.isFinite(salarioRaw) ? round2(clamp(salarioRaw, 500, 100000)) : DEFAULT_CONFIG.salario;

  const adm = parseYmd(raw.admissao, DEFAULT_CONFIG.admissao);
  let dem = parseYmd(raw.demissao, DEFAULT_CONFIG.demissao);
  if (dem.ms < adm.ms) dem = adm;

  const feriasRaw = Number(raw.feriasVencidas);
  const feriasVencidas = Number.isFinite(feriasRaw) ? clamp(Math.round(feriasRaw), 0, 2) : DEFAULT_CONFIG.feriasVencidas;

  const depRaw = Number(raw.dependentes);
  const dependentes = Number.isFinite(depRaw) ? clamp(Math.round(depRaw), 0, 10) : DEFAULT_CONFIG.dependentes;

  let fgtsManual = null;
  if (raw.fgtsManual !== null && raw.fgtsManual !== '' && raw.fgtsManual !== undefined) {
    const fgtsNum = Number(raw.fgtsManual);
    if (Number.isFinite(fgtsNum) && fgtsNum >= 0) fgtsManual = round2(clamp(fgtsNum, 0, 5000000));
  }

  const taxTable = TAX_TABLES.includes(raw.taxTable) ? raw.taxTable : DEFAULT_CONFIG.taxTable;

  return {
    tipo,
    aviso,
    salario,
    admissao: adm.iso,
    demissao: dem.iso,
    feriasVencidas,
    dependentes,
    fgtsManual,
    taxTable
  };
}

function computeTenure(admissaoIso, demissaoIso) {
  const adm = parseYmd(admissaoIso, DEFAULT_CONFIG.admissao);
  const dem = parseYmd(demissaoIso, DEFAULT_CONFIG.demissao);
  if (dem.ms < adm.ms) {
    return {
      anosCompletos: 0,
      mesesRestantes: 0,
      diasTrabalhados: 0,
      meses13: 0,
      mesesFerias: 0,
      mesesTotais: 0,
      diasAviso: 30
    };
  }

  let anosCompletos = dem.y - adm.y;
  if (dem.m < adm.m || (dem.m === adm.m && dem.d < adm.d)) {
    anosCompletos--;
  }
  anosCompletos = Math.max(0, anosCompletos);

  // Days worked in termination month (CLT Art. 64: 30-day divisor; full month = 30 days)
  const lastDayDemMonth = daysInMonth(dem.y, dem.m);
  let diasTrabalhados;
  if (adm.y === dem.y && adm.m === dem.m) {
    diasTrabalhados = adm.d === 1 && dem.d === lastDayDemMonth ? 30 : Math.min(30, dem.d - adm.d + 1);
  } else {
    diasTrabalhados = dem.d === lastDayDemMonth ? 30 : Math.min(30, dem.d);
  }

  // 13º salário proportional avos in termination year (1/12 per month with >= 15 days worked)
  let meses13 = 0;
  for (let m = 1; m <= dem.m; m++) {
    if (adm.y === dem.y && m < adm.m) continue;
    const startD = (adm.y === dem.y && m === adm.m) ? adm.d : 1;
    const endD = m === dem.m ? dem.d : daysInMonth(dem.y, m);
    if (endD - startD + 1 >= 15) meses13++;
  }

  // Férias proporcionais avos since latest employment anniversary (15+ days = +1/12)
  const annivY = (dem.m > adm.m || (dem.m === adm.m && dem.d >= adm.d)) ? dem.y : dem.y - 1;
  let curY = annivY;
  let curM = adm.m;
  let curD = Math.min(adm.d, daysInMonth(curY, curM));
  let mesesFerias = 0;

  for (let step = 0; step < 12; step++) {
    let nextY = curY;
    let nextM = curM + 1;
    if (nextM > 12) { nextM = 1; nextY++; }
    const nextD = Math.min(adm.d, daysInMonth(nextY, nextM));
    const nextMs = Date.UTC(nextY, nextM - 1, nextD);
    if (nextMs <= dem.ms) {
      mesesFerias++;
      curY = nextY;
      curM = nextM;
      curD = nextD;
    } else {
      break;
    }
  }
  const anchorMs = Date.UTC(curY, curM - 1, curD);
  const remDays = Math.round((dem.ms - anchorMs) / 86400000);
  if (remDays >= 14 && mesesFerias < 12) mesesFerias++;

  const mesesTotais = anosCompletos * 12 + mesesFerias;
  // Lei 12.506/2011: 30 days + 3 days per complete year, capped at 90 days total
  const diasAviso = Math.min(90, 30 + anosCompletos * 3);

  return {
    anosCompletos,
    mesesRestantes: mesesFerias,
    diasTrabalhados,
    meses13,
    mesesFerias,
    mesesTotais,
    diasAviso
  };
}

function calcINSS(gross, taxTable = '2026') {
  const base = Math.max(0, Number(gross) || 0);
  if (base === 0) return 0;
  const brackets = INSS_TABLES[taxTable] || INSS_TABLES['2026'];
  let total = 0;
  let prev = 0;
  for (const { limit, rate } of brackets) {
    if (base <= prev) break;
    const slice = Math.min(base, limit) - prev;
    total += slice * rate;
    prev = limit;
  }
  return round2(total);
}

function calcStandardIRRF(base) {
  if (base <= 2428.80) return 0;
  if (base <= 2826.65) return Math.max(0, base * 0.075 - 182.16);
  if (base <= 3751.05) return Math.max(0, base * 0.15 - 394.16);
  if (base <= 4664.68) return Math.max(0, base * 0.225 - 675.49);
  return Math.max(0, base * 0.275 - 908.73);
}

function calcIRRF(grossTaxable, inss, dependentes = 0, taxTable = '2026') {
  const gross = Math.max(0, Number(grossTaxable) || 0);
  if (gross === 0) return 0;
  const legalDed = (Number(inss) || 0) + Math.max(0, Number(dependentes) || 0) * IRRF_DEP_DEDUCTION;
  const effDed = Math.max(legalDed, IRRF_SIMPLIFIED_DEDUCTION);
  const base = Math.max(0, gross - effDed);
  let ir = calcStandardIRRF(base);

  if (taxTable === '2026') {
    if (gross <= 5000) return 0;
    if (gross <= 7350) {
      const redutor = Math.max(0, 978.62 - 0.133145 * gross);
      ir = Math.max(0, ir - redutor);
    }
  }
  return round2(ir);
}

function computeRescisao(rawConfig = {}) {
  const config = normalizeConfig(rawConfig);
  const tenure = computeTenure(config.admissao, config.demissao);
  const { salario, tipo, aviso, feriasVencidas, dependentes, taxTable } = config;

  // 1. Verbas rescisórias (Proventos)
  const saldoSalario = round2((salario / 30) * tenure.diasTrabalhados);

  let avisoPrevioValor = 0;
  let avosAviso = 0;
  let avisoFator = 1;
  if (tipo === 'semJustaCausa' && aviso === 'indenizado') {
    avisoPrevioValor = round2((salario / 30) * tenure.diasAviso);
    avosAviso = Math.floor(tenure.diasAviso / 30) + ((tenure.diasAviso % 30) >= 15 ? 1 : 0);
  } else if (tipo === 'acordo' && aviso === 'indenizado') {
    avisoFator = 0.5;
    avisoPrevioValor = round2((salario / 30) * tenure.diasAviso * 0.5);
    avosAviso = Math.floor(tenure.diasAviso / 30) + ((tenure.diasAviso % 30) >= 15 ? 1 : 0);
  }

  let decimoTerceiroProp = 0;
  let decimoTerceiroAviso = 0;
  let feriasPropBase = 0;
  let feriasPropTerco = 0;
  let feriasAviso = 0;

  if (tipo !== 'justaCausa') {
    decimoTerceiroProp = round2((salario / 12) * tenure.meses13);
    decimoTerceiroAviso = round2((salario / 12) * avosAviso * avisoFator);
    feriasPropBase = round2((salario / 12) * tenure.mesesFerias);
    feriasPropTerco = round2(feriasPropBase / 3);
    const feriasAvisoBase = round2((salario / 12) * avosAviso * avisoFator);
    feriasAviso = round2(feriasAvisoBase * (4 / 3));
  }

  const feriasVencidasTotal = round2(feriasVencidas * salario * (4 / 3));
  const feriasPropTotal = round2(feriasPropBase + feriasPropTerco);

  const totalBruto = round2(
    saldoSalario +
    avisoPrevioValor +
    decimoTerceiroProp +
    decimoTerceiroAviso +
    feriasPropTotal +
    feriasAviso +
    feriasVencidasTotal
  );

  // 2. Descontos (INSS / IRRF / Aviso não cumprido)
  // Férias indenizadas + 1/3, aviso prévio indenizado e multa FGTS são isentos de INSS/IRRF na rescisão.
  const inssSalario = calcINSS(saldoSalario, taxTable);
  const irrfSalario = calcIRRF(saldoSalario, inssSalario, dependentes, taxTable);

  const base13Tributavel = round2(decimoTerceiroProp);
  const inss13 = calcINSS(base13Tributavel, taxTable);
  const irrf13 = calcIRRF(base13Tributavel, inss13, dependentes, taxTable);

  const descontoAviso = (tipo === 'pedidoDemissao' && aviso === 'naoCumprido') ? round2(salario) : 0;

  const totalDescontos = round2(inssSalario + irrfSalario + inss13 + irrf13 + descontoAviso);
  const liquidoTRCT = round2(Math.max(0, totalBruto - totalDescontos));

  // 3. FGTS & Multa Rescisória (conta vinculada Caixa)
  const fgtsEstimadoBase = round2(salario * 0.08 * tenure.mesesTotais);
  const fgtsSaldoAnterior = config.fgtsManual !== null ? config.fgtsManual : fgtsEstimadoBase;
  const fgtsMesRescisao = round2((saldoSalario + decimoTerceiroProp + avisoPrevioValor + decimoTerceiroAviso) * 0.08);
  const fgtsBaseMulta = round2(fgtsSaldoAnterior + fgtsMesRescisao);

  let multaRate = 0;
  let saqueRate = 0;
  let seguroDesemprego = false;
  if (tipo === 'semJustaCausa') {
    multaRate = 0.40;
    saqueRate = 1.0;
    seguroDesemprego = tenure.mesesTotais >= 12;
  } else if (tipo === 'acordo') {
    multaRate = 0.20;
    saqueRate = 0.80;
    seguroDesemprego = false;
  }

  const fgtsMulta = round2(fgtsBaseMulta * multaRate);
  const fgtsTotalConta = round2(fgtsBaseMulta + fgtsMulta);
  const fgtsSaqueEstimado = round2((fgtsBaseMulta * saqueRate) + fgtsMulta);
  const totalGeralReceber = round2(liquidoTRCT + fgtsSaqueEstimado);

  return {
    config,
    tenure,
    proventos: {
      saldoSalario,
      avisoPrevioValor,
      avosAviso,
      decimoTerceiroProp,
      decimoTerceiroAviso,
      feriasPropBase,
      feriasPropTerco,
      feriasPropTotal,
      feriasAviso,
      feriasVencidasTotal,
      totalBruto
    },
    descontos: {
      inssSalario,
      irrfSalario,
      inss13,
      irrf13,
      descontoAviso,
      totalDescontos
    },
    fgts: {
      isEstimated: config.fgtsManual === null,
      fgtsEstimadoBase,
      fgtsSaldoAnterior,
      fgtsMesRescisao,
      fgtsBaseMulta,
      multaRate,
      fgtsMulta,
      saqueRate,
      fgtsTotalConta,
      fgtsSaqueEstimado
    },
    liquidoTRCT,
    totalGeralReceber,
    direitos: {
      saqueFGTS: saqueRate > 0,
      seguroDesemprego
    }
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    TERMINATION_TYPES,
    AVISO_MODES,
    TAX_TABLES,
    DEFAULT_CONFIG,
    normalizeConfig,
    computeTenure,
    calcINSS,
    calcIRRF,
    computeRescisao
  };
}
