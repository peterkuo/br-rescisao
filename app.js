'use strict';

const el = id => document.getElementById(id);
const storageKey = 'br-rescisao.language';
const stateKey = 'br-rescisao.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_CONFIG);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_CONFIG);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_CONFIG);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatBRL(amount) {
  const n = Number(amount) || 0;
  return 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'br-rescisao', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function makeLedgerItem(label, amountText, opts = {}) {
  const li = document.createElement('li');
  const left = document.createElement('span');
  left.className = 'ledger-label';
  const textSpan = document.createElement('span');
  textSpan.textContent = label;
  left.append(textSpan);
  if (opts.exemptLabel) {
    const badge = document.createElement('span');
    badge.className = 'exempt-pill';
    badge.textContent = opts.exemptLabel;
    left.append(badge);
  }
  const right = document.createElement('strong');
  right.className = 'ledger-val' + (opts.negative ? ' danger-text' : opts.accent ? ' accent-text' : '');
  right.dir = 'ltr';
  right.textContent = amountText;
  li.append(left, right);
  return li;
}

function render() {
  const t = messages[currentLang()];
  const res = computeRescisao(state);
  state = res.config;

  // Hero card
  const pill = el('statusPill');
  if (state.tipo === 'semJustaCausa') {
    pill.dataset.status = 'fgts';
    pill.textContent = t.statusFgts40;
  } else if (state.tipo === 'acordo') {
    pill.dataset.status = 'acordo';
    pill.textContent = t.statusAcordo;
  } else if (state.tipo === 'justaCausa') {
    pill.dataset.status = 'justa';
    pill.textContent = t.statusJustaCausa;
  } else {
    pill.dataset.status = 'none';
    pill.textContent = t.statusNoFgts;
  }

  el('liquidoTrct').textContent = formatBRL(res.liquidoTRCT);
  el('totalWithFgts').textContent = res.fgts.fgtsSaqueEstimado > 0
    ? `${t.heroSubTotal}: ${formatBRL(res.totalGeralReceber)}`
    : '';

  el('bdBruto').textContent = formatBRL(res.proventos.totalBruto);
  el('bdDescontos').textContent = '−' + formatBRL(res.descontos.totalDescontos);
  el('bdFgts').textContent = formatBRL(res.fgts.fgtsSaqueEstimado);

  el('tenureSummary').textContent = t.tenureSummary
    .replace('{y}', String(res.tenure.anosCompletos))
    .replace('{m}', String(res.tenure.mesesRestantes))
    .replace('{av}', String(res.tenure.diasAviso))
    .replace('{d13}', String(res.tenure.meses13))
    .replace('{df}', String(res.tenure.mesesFerias));

  const sdBadge = el('sdBadge');
  sdBadge.dataset.eligible = String(res.direitos.seguroDesemprego);
  sdBadge.textContent = res.direitos.seguroDesemprego ? t.sdYes : t.sdNo;

  // Pressed states
  for (const btn of document.querySelectorAll('[data-tipo]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.tipo === state.tipo));
  }
  for (const btn of document.querySelectorAll('[data-aviso]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.aviso === state.aviso));
  }
  for (const btn of document.querySelectorAll('[data-ferias]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.ferias) === state.feriasVencidas));
  }
  for (const btn of document.querySelectorAll('[data-dep]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.dep) === state.dependentes));
  }
  for (const btn of document.querySelectorAll('[data-tax-table]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.taxTable === state.taxTable));
  }

  // Contextual aviso options
  const avisoField = el('avisoField');
  const indBtn = el('avisoIndBtn');
  const trabBtn = el('avisoTrabBtn');
  const naoBtn = el('avisoNaoBtn');
  if (state.tipo === 'justaCausa') {
    avisoField.hidden = true;
  } else if (state.tipo === 'pedidoDemissao') {
    avisoField.hidden = false;
    indBtn.hidden = true;
    trabBtn.hidden = false;
    naoBtn.hidden = false;
  } else {
    avisoField.hidden = false;
    indBtn.hidden = false;
    trabBtn.hidden = false;
    naoBtn.hidden = true;
  }

  // Inputs sync
  const salInput = el('salario');
  if (document.activeElement !== salInput) salInput.value = String(state.salario);
  const admInput = el('admissao');
  if (document.activeElement !== admInput) admInput.value = state.admissao;
  const demInput = el('demissao');
  if (document.activeElement !== demInput) demInput.value = state.demissao;

  const fgtsInput = el('fgtsManual');
  fgtsInput.placeholder = t.fgtsPlaceholder.replace('{est}', formatBRL(res.fgts.fgtsEstimadoBase));
  if (document.activeElement !== fgtsInput) {
    fgtsInput.value = state.fgtsManual !== null ? String(state.fgtsManual) : '';
  }

  // Breakdown lists
  const prov = [];
  prov.push(makeLedgerItem(
    t.itemSaldo.replace('{d}', String(res.tenure.diasTrabalhados)),
    formatBRL(res.proventos.saldoSalario)
  ));
  if (res.proventos.avisoPrevioValor > 0) {
    prov.push(makeLedgerItem(
      t.itemAviso.replace('{d}', String(res.tenure.diasAviso)),
      formatBRL(res.proventos.avisoPrevioValor),
      { exemptLabel: t.exemptBadge }
    ));
  }
  if (res.proventos.decimoTerceiroProp > 0) {
    prov.push(makeLedgerItem(
      t.item13Prop.replace('{m}', String(res.tenure.meses13)),
      formatBRL(res.proventos.decimoTerceiroProp)
    ));
  }
  if (res.proventos.decimoTerceiroAviso > 0) {
    prov.push(makeLedgerItem(
      t.item13Aviso.replace('{m}', String(res.proventos.avosAviso)),
      formatBRL(res.proventos.decimoTerceiroAviso),
      { exemptLabel: t.exemptBadge }
    ));
  }
  if (res.proventos.feriasPropTotal > 0) {
    prov.push(makeLedgerItem(
      t.itemFeriasProp.replace('{m}', String(res.tenure.mesesFerias)),
      formatBRL(res.proventos.feriasPropTotal),
      { exemptLabel: t.exemptBadge }
    ));
  }
  if (res.proventos.feriasAviso > 0) {
    prov.push(makeLedgerItem(
      t.itemFeriasAviso.replace('{m}', String(res.proventos.avosAviso)),
      formatBRL(res.proventos.feriasAviso),
      { exemptLabel: t.exemptBadge }
    ));
  }
  if (res.proventos.feriasVencidasTotal > 0) {
    prov.push(makeLedgerItem(
      t.itemFeriasVenc,
      formatBRL(res.proventos.feriasVencidasTotal),
      { exemptLabel: t.exemptBadge }
    ));
  }
  el('proventosList').replaceChildren(...prov);

  const desc = [];
  desc.push(makeLedgerItem(t.itemInssSal, '−' + formatBRL(res.descontos.inssSalario), { negative: true }));
  desc.push(makeLedgerItem(t.itemIrrfSal, '−' + formatBRL(res.descontos.irrfSalario), { negative: true }));
  if (res.proventos.decimoTerceiroProp > 0) {
    desc.push(makeLedgerItem(t.itemInss13, '−' + formatBRL(res.descontos.inss13), { negative: true }));
    desc.push(makeLedgerItem(t.itemIrrf13, '−' + formatBRL(res.descontos.irrf13), { negative: true }));
  }
  if (res.descontos.descontoAviso > 0) {
    desc.push(makeLedgerItem(t.itemDescAviso, '−' + formatBRL(res.descontos.descontoAviso), { negative: true }));
  }
  el('descontosList').replaceChildren(...desc);

  const fgtsItems = [
    makeLedgerItem(t.itemFgtsBase, formatBRL(res.fgts.fgtsBaseMulta)),
    makeLedgerItem(
      t.itemFgtsMulta.replace('{rate}', String(Math.round(res.fgts.multaRate * 100))),
      formatBRL(res.fgts.fgtsMulta),
      { exemptLabel: t.exemptBadge }
    ),
    makeLedgerItem(t.itemFgtsSaque, formatBRL(res.fgts.fgtsSaqueEstimado), { accent: true })
  ];
  el('fgtsList').replaceChildren(...fgtsItems);
}

// Event wiring
for (const btn of document.querySelectorAll('[data-tipo]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, tipo: btn.dataset.tipo });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-aviso]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, aviso: btn.dataset.aviso });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-ferias]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, feriasVencidas: Number(btn.dataset.ferias) });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-dep]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, dependentes: Number(btn.dataset.dep) });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-tax-table]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, taxTable: btn.dataset.taxTable });
    saveState();
    render();
  };
}

function updateSalario(next) {
  state = normalizeConfig({ ...state, salario: next });
  saveState();
  render();
}

el('salarioDown').onclick = () => updateSalario(state.salario - 500);
el('salarioUp').onclick = () => updateSalario(state.salario + 500);
el('salario').oninput = () => {
  const v = Number(el('salario').value);
  if (Number.isFinite(v) && v >= 500) updateSalario(v);
};
el('salario').onblur = () => { el('salario').value = String(state.salario); };

el('admissao').onchange = () => {
  state = normalizeConfig({ ...state, admissao: el('admissao').value });
  saveState();
  render();
};
el('demissao').onchange = () => {
  state = normalizeConfig({ ...state, demissao: el('demissao').value });
  saveState();
  render();
};

el('fgtsManual').oninput = () => {
  const raw = el('fgtsManual').value.trim();
  state = normalizeConfig({ ...state, fgtsManual: raw === '' ? null : Number(raw) });
  saveState();
  render();
};
el('fgtsAutoBtn').onclick = () => {
  state = normalizeConfig({ ...state, fgtsManual: null });
  el('fgtsManual').value = '';
  saveState();
  render();
};

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const res = computeRescisao(state);
  const tipoLabels = {
    semJustaCausa: t.tipoSemJusta,
    pedidoDemissao: t.tipoPedido,
    acordo: t.tipoAcordo,
    justaCausa: t.tipoJusta
  };
  const text = t.summaryTemplate
    .replace('{tipo}', tipoLabels[state.tipo])
    .replace('{sal}', formatBRL(state.salario))
    .replace('{adm}', state.admissao)
    .replace('{dem}', state.demissao)
    .replace('{trct}', formatBRL(res.liquidoTRCT))
    .replace('{bruto}', formatBRL(res.proventos.totalBruto))
    .replace('{desc}', formatBRL(res.descontos.totalDescontos))
    .replace('{rate}', String(Math.round(res.fgts.multaRate * 100)))
    .replace('{fgts}', formatBRL(res.fgts.fgtsSaqueEstimado))
    .replace('{total}', formatBRL(res.totalGeralReceber));
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_CONFIG);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

// Global keyboard shortcut '?' to open Help when not typing in an input
document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

// Global error boundary fallback
window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();
