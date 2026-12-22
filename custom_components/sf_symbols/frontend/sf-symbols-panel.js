// SF Symbols for Home Assistant – symbol browser (sidebar panel "SF Symbols", admins only).
//
// Lists every symbol of the index with search (Apple's keywords + German terms), switches between the
// "sf:" and "ios:" names and the variants (monochrome / hierarchical / multicolor). A click copies the
// icon name, e.g. "sf:house.fill" or "sf:cloud.sun.fill#multicolor". Only the visible rows are rendered
// (thousands of symbols). The icons are drawn by Home Assistant's own <ha-icon>, so they look exactly
// like on a dashboard; colours come from the active theme's CSS variables. The search term lives in
// the address (/sf-symbols?q=lamp), so a search can be shared as a link.
//
// The data comes from the loader module (same version directory, same symbol files, nothing else).
import { retryable } from "./sf-symbols.js";

export const STYLE_SUFFIX = { "": "", h: "#hierarchical", m: "#multicolor" };
export const MIN_CELL = 88;
export const ROW_HEIGHT = 96;
export const OVERSCAN = 3;
// toast: a short confirmation; when copying fails the name stays long enough to read or select it
export const TOAST_MS = 1800;
export const TOAST_FAILED_MS = 10000;
// symbol data not reachable (Home Assistant restarting): next try by itself
export const LOAD_RETRY_MS = 5000;

const TEXT = {
  en: {
    search: "Search symbols",
    mono: "Monochrome",
    h: "Hierarchical",
    m: "Multicolor",
    count: (n, total) => (n === total ? `${fmt(total)} symbols` : `${fmt(n)} of ${fmt(total)}`),
    copied: (name) => `Copied ${name}`,
    copyFailed: (name) => `Copy not possible – ${name}`,
    loading: "Loading symbols …",
    failed: "Symbol data not reachable. Trying again …",
    empty: "No symbol found",
    hint: "Click a symbol to copy its name, Enter copies the first",
    menu: "Menu",
    clear: "Clear search",
    prefix: "Icon set",
    style: "Variant",
  },
  de: {
    search: "Symbole suchen",
    mono: "Einfarbig",
    h: "Hierarchisch",
    m: "Mehrfarbig",
    count: (n, total) => (n === total ? `${fmt(total)} Symbole` : `${fmt(n)} von ${fmt(total)}`),
    copied: (name) => `${name} kopiert`,
    copyFailed: (name) => `Kopieren nicht möglich – ${name}`,
    loading: "Symbole werden geladen …",
    failed: "Symboldaten nicht erreichbar. Neuer Versuch läuft …",
    empty: "Kein Symbol gefunden",
    hint: "Klick auf ein Symbol kopiert den Namen, Enter den ersten",
    menu: "Menü",
    clear: "Suche leeren",
    prefix: "Symbolsatz",
    style: "Variante",
  },
  fr: {
    search: "Rechercher des symboles",
    mono: "Monochrome",
    h: "Hiérarchique",
    m: "Multicolore",
    count: (n, total) => (n === total ? `${fmt(total)} symboles` : `${fmt(n)} sur ${fmt(total)}`),
    copied: (name) => `${name} copié`,
    copyFailed: (name) => `Copie impossible : ${name}`,
    loading: "Chargement des symboles …",
    failed: "Données des symboles inaccessibles. Nouvelle tentative …",
    empty: "Aucun symbole trouvé. La recherche comprend l’anglais et l’allemand, p. ex. « lamp ».",
    hint: "Cliquez sur un symbole pour copier son nom, Entrée copie le premier",
    menu: "Menu",
    clear: "Effacer la recherche",
    prefix: "Jeu d’icônes",
    style: "Variante",
  },
  nl: {
    search: "Symbolen zoeken",
    mono: "Eenkleurig",
    h: "Hiërarchisch",
    m: "Meerkleurig",
    count: (n, total) => (n === total ? `${fmt(total)} symbolen` : `${fmt(n)} van ${fmt(total)}`),
    copied: (name) => `${name} gekopieerd`,
    copyFailed: (name) => `Kopiëren niet mogelijk: ${name}`,
    loading: "Symbolen laden …",
    failed: "Symboolgegevens niet bereikbaar. Nieuwe poging …",
    empty: "Geen symbool gevonden. Zoeken werkt met Engelse en Duitse woorden, bijv. ‘lamp’.",
    hint: "Klik op een symbool om de naam te kopiëren, Enter kopieert het eerste",
    menu: "Menu",
    clear: "Zoekopdracht wissen",
    prefix: "Pictogramset",
    style: "Variant",
  },
  es: {
    search: "Buscar símbolos",
    mono: "Monocromo",
    h: "Jerárquico",
    m: "Multicolor",
    count: (n, total) => (n === total ? `${fmt(total)} símbolos` : `${fmt(n)} de ${fmt(total)}`),
    copied: (name) => `${name} copiado`,
    copyFailed: (name) => `No se puede copiar: ${name}`,
    loading: "Cargando símbolos …",
    failed: "No se puede acceder a los datos de los símbolos. Reintentando …",
    empty: "No se encontró ningún símbolo. La búsqueda entiende inglés y alemán, p. ej. «lamp».",
    hint: "Haz clic en un símbolo para copiar su nombre, Intro copia el primero",
    menu: "Menú",
    clear: "Borrar búsqueda",
    prefix: "Conjunto de iconos",
    style: "Variante",
  },
  it: {
    search: "Cerca simboli",
    mono: "Monocromatico",
    h: "Gerarchico",
    m: "Multicolore",
    count: (n, total) => (n === total ? `${fmt(total)} simboli` : `${fmt(n)} di ${fmt(total)}`),
    copied: (name) => `${name} copiato`,
    copyFailed: (name) => `Impossibile copiare: ${name}`,
    loading: "Caricamento dei simboli …",
    failed: "Dati dei simboli non raggiungibili. Nuovo tentativo …",
    empty: "Nessun simbolo trovato. La ricerca capisce inglese e tedesco, ad es. «lamp».",
    hint: "Fai clic su un simbolo per copiarne il nome, Invio copia il primo",
    menu: "Menu",
    clear: "Cancella ricerca",
    prefix: "Set di icone",
    style: "Variante",
  },
  zh: {
    search: "搜索符号",
    mono: "单色",
    h: "分层",
    m: "多色",
    count: (n, total) => (n === total ? `${fmt(total)} 个符号` : `${fmt(n)} / ${fmt(total)}`),
    copied: (name) => `已复制 ${name}`,
    copyFailed: (name) => `无法复制：${name}`,
    loading: "正在加载符号…",
    failed: "无法获取符号数据，正在重试…",
    empty: "未找到符号。请使用英语或德语搜索，例如“lamp”。",
    hint: "点击符号即可复制名称，按 Enter 复制第一个",
    menu: "菜单",
    clear: "清除搜索",
    prefix: "图标集",
    style: "变体",
  },
};

// Traditional Chinese (zh-Hant, Taiwan, Hong Kong, Macau) gets English rather than simplified characters
const TRADITIONAL_CHINESE = /^zh[-_](hant|tw|hk|mo)\b/i;

let numberFormat = null;
function fmt(n) {
  try {
    numberFormat ??= new Intl.NumberFormat();
    return numberFormat.format(n);
  } catch (e) {
    return String(n);
  }
}

export function textFor(language) {
  const lang = String(language || "");
  if (TRADITIONAL_CHINESE.test(lang)) return TEXT.en;
  return TEXT[lang.slice(0, 2).toLowerCase()] || TEXT.en;
}

// Search term in the page address (/sf-symbols?q=lamp), so a search can be shared as a link.
export const QUERY_PARAM = "q";
// typing replaces the address at most this often (browsers throttle history.replaceState)
export const URL_DEBOUNCE_MS = 400;

/** Search term from a page address, "" when there is none. */
export function queryFromUrl(href) {
  try {
    return new URL(href, "http://x").searchParams.get(QUERY_PARAM)?.trim() || "";
  } catch (e) {
    return "";
  }
}

/**
 * Same address with the search term set (removed when empty), as path + search + hash for
 * history.replaceState; null when nothing changes. Other parameters and the hash stay.
 */
export function urlWithQuery(href, query) {
  let url;
  try {
    url = new URL(href);
  } catch (e) {
    return null;
  }
  const q = String(query || "").trim();
  if ((url.searchParams.get(QUERY_PARAM) || "") === q) return null;
  if (q) url.searchParams.set(QUERY_PARAM, q);
  else url.searchParams.delete(QUERY_PARAM);
  return `${url.pathname}${url.search}${url.hash}`;
}

/** Name as written in the icon set: "ios:" uses "-" where Apple uses ".". */
export function displayName(prefix, name) {
  return prefix === "ios" ? name.replace(/\./g, "-") : name;
}

/** Full icon string for dashboards/entities, e.g. "sf:cloud.sun.fill#multicolor". */
export function iconName(prefix, name, style = "") {
  return `${prefix}:${displayName(prefix, name)}${STYLE_SUFFIX[style] || ""}`;
}

/**
 * Search entries from the "sf:" picker list ({name, keywords}; keywords already contain the name
 * parts). `parts` = name parts, `words` = name parts, keywords and the words of multi-word keywords
 * ("floor-lamp" → "floor", "lamp"). Names that start with a number (hundreds of "01.circle") go last,
 * so the browser does not open with screens full of digits.
 */
export function buildEntries(list) {
  const entries = list.map(({ name, keywords = [] }) => {
    const parts = name.split(".");
    const words = new Set(parts);
    for (const k of keywords) {
      words.add(k);
      if (k.includes("-")) for (const w of k.split("-")) if (w) words.add(w);
    }
    // One string each, every word between line breaks: searching it is much faster than going through lists
    const text = (list) => `\n${list.join("\n")}\n`;
    return { name, parts: text(parts), words: text([...words]) };
  });
  const digit = (e) => /^\d/.test(e.name);
  return [...entries.filter((e) => !digit(e)), ...entries.filter(digit)];
}

/** Lower case, without "sf:"/"ios:" and "#variant", "-"/"_"/spaces as Apple's ".". */
export function normalizeQuery(query) {
  let q = String(query || "").trim().toLowerCase();
  q = q.replace(/^(sf|ios):/, "");
  const hash = q.indexOf("#");
  if (hash >= 0) q = q.slice(0, hash);
  return q.replace(/[\s\-_]+/g, ".").replace(/\.{2,}/g, ".").replace(/^\.|\.$/g, "");
}

/**
 * Filters and ranks: exact name, its variations, every word is a name part, every word is a keyword;
 * then unfinished words: name prefix, every word starts a name part, every word starts a keyword, name
 * contains the query. Whole words go first, so "Mond" shows the moon and not "diamond", "Bad" the
 * shower and not "badge". Within a rank shorter names first, then index order.
 * `allowed` (Set of names) limits the result, e.g. to symbols with a multicolor variant.
 */
export function searchEntries(entries, query, allowed = null) {
  const q = normalizeQuery(query);
  const pool = allowed ? entries.filter((e) => allowed.has(e.name)) : entries;
  if (!q) return pool;
  const tokens = q.split(".");
  const beginnings = tokens.map((t) => `\n${t}`);
  const wholes = beginnings.map((t) => `${t}\n`);
  const starts = (text) => beginnings.every((t) => text.includes(t));
  const whole = (text) => wholes.every((t) => text.includes(t));
  const hits = [];
  for (let i = 0; i < pool.length; i++) {
    const e = pool[i];
    let rank;
    // The name parts are among the words, so most symbols are ruled out by the first check
    if (!starts(e.words)) {
      if (!e.name.includes(q)) continue;
      rank = e.name.startsWith(q) ? 4 : 7;
    } else if (e.name === q) rank = 0;
    else if (e.name.startsWith(`${q}.`)) rank = 1;
    else if (whole(e.parts)) rank = 2;
    else if (whole(e.words)) rank = 3;
    else if (e.name.startsWith(q)) rank = 4;
    else if (starts(e.parts)) rank = 5;
    else rank = 6;
    hits.push({ rank, len: e.name.length, i });
  }
  hits.sort((a, b) => a.rank - b.rank || a.len - b.len || a.i - b.i);
  return hits.map((h) => pool[h.i]);
}

/**
 * Visible part of the grid in its own coordinates: the scroller's box cut to the window (whichever of
 * the two scrolls), relative to the grid's top. Rects as from getBoundingClientRect().
 */
export function visibleWindow(gridRect, scrollerRect, windowHeight) {
  const top = Math.max(scrollerRect.top, 0);
  const bottom = Math.min(scrollerRect.bottom, windowHeight);
  return { top: top - gridRect.top, height: Math.max(0, bottom - top) };
}

/** Columns, cell width and total height of the grid for a given inner width. */
export function gridMetrics(width, count, minCell = MIN_CELL, rowHeight = ROW_HEIGHT) {
  const cols = Math.max(1, Math.floor(width / minCell));
  const rows = Math.ceil(count / cols);
  return { cols, cellWidth: width / cols, rows, height: rows * rowHeight };
}

/** Indexes [start, end) to render for a scroll position, plus `overscan` rows above and below. */
export function visibleRange(scrollTop, viewport, cols, count, rowHeight = ROW_HEIGHT, overscan = OVERSCAN) {
  const first = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
  const last = Math.max(0, Math.ceil((scrollTop + viewport) / rowHeight)) + overscan;
  return { start: Math.min(count, first * cols), end: Math.min(count, last * cols) };
}

/**
 * Cell the keyboard moves to from cell `index`, or null when the key does nothing here (then the browser
 * keeps its own handling). Page keys move by the fully visible rows.
 */
export function moveFocus(key, index, cols, count, pageRows = 1) {
  const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols };
  const page = Math.max(1, pageRows) * cols;
  let next;
  if (key in step) next = index + step[key];
  else if (key === "PageDown") next = Math.min(index + page, count - 1);
  else if (key === "PageUp") next = Math.max(index - page, 0);
  else if (key === "Home") next = 0;
  else if (key === "End") next = count - 1;
  else return null;
  // from the last full row down into a shorter last row
  if (key === "ArrowDown" && next >= count && Math.floor(index / cols) < Math.floor((count - 1) / cols)) next = count - 1;
  return next >= 0 && next < count ? next : null;
}

/**
 * Copies text. navigator.clipboard needs a secure context (https/localhost); Home Assistant is often
 * reached over plain http in the LAN, so fall back to a hidden textarea + execCommand("copy").
 */
export async function copyText(text, nav = globalThis.navigator, doc = globalThis.document) {
  try {
    if (nav?.clipboard?.writeText) {
      await nav.clipboard.writeText(text);
      return true;
    }
  } catch (e) {
    /* fall through to the textarea */
  }
  let area = null;
  // the textarea takes the focus: give it back, or keyboard users lose their place
  let focused = doc?.activeElement;
  while (focused?.shadowRoot?.activeElement) focused = focused.shadowRoot.activeElement;
  try {
    area = doc.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "0";
    area.style.opacity = "0";
    doc.body.appendChild(area);
    area.select();
    area.setSelectionRange(0, text.length); // iOS selects nothing with select() alone
    return Boolean(doc.execCommand("copy"));
  } catch (e) {
    return false;
  } finally {
    area?.remove?.();
    focused?.focus?.({ preventScroll: true });
  }
}

const STORE_KEY = "sf-symbols-panel";

function loadPrefs() {
  try {
    const p = JSON.parse(globalThis.localStorage?.getItem(STORE_KEY) || "{}");
    return { prefix: p.prefix === "ios" ? "ios" : "sf", style: Object.hasOwn(STYLE_SUFFIX, p.style) ? p.style : "" };
  } catch (e) {
    return { prefix: "sf", style: "" };
  }
}

function savePrefs(prefs) {
  try {
    globalThis.localStorage?.setItem(STORE_KEY, JSON.stringify(prefs));
  } catch (e) {
    /* private mode: just not remembered */
  }
}

const MENU_PATH = "M3,6H21V8H3V6M3,11H21V13H3V11M3,16H21V18H3V16Z";
const SEARCH_PATH =
  "M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z";
const CLOSE_PATH =
  "M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z";
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"></path></svg>`;

const STYLE = `
:host {
  /* Home Assistant's panel container has no fixed height: take the viewport, the grid scrolls inside.
     The container already pads the safe areas (top/bottom insets), so leave them out here. */
  display: block;
  height: calc(100vh - var(--safe-area-inset-top, 0px) - var(--safe-area-inset-bottom, 0px));
  height: calc(100dvh - var(--safe-area-inset-top, 0px) - var(--safe-area-inset-bottom, 0px));
  background: var(--primary-background-color, #fafafa);
  color: var(--primary-text-color, #212121);
  font-family: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, Roboto, system-ui, sans-serif));
  -webkit-font-smoothing: antialiased;
}
.root { display: flex; flex-direction: column; height: 100%; position: relative; }
header {
  display: flex; align-items: center; gap: 4px; flex: none;
  height: var(--header-height, 56px); padding: 0 12px;
  background: var(--app-header-background-color, var(--primary-color, #03a9f4));
  color: var(--app-header-text-color, #fff);
  border-bottom: var(--app-header-border-bottom, none);
  box-sizing: border-box;
}
header .title { font-size: 20px; font-weight: 400; margin-left: 12px; flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.icon-btn {
  width: 40px; height: 40px; border: none; border-radius: 50%; background: none; color: inherit;
  display: inline-flex; align-items: center; justify-content: center; cursor: pointer; padding: 0;
}
.icon-btn:hover { background: rgba(127, 127, 127, 0.15); }
.icon-btn svg { width: 24px; height: 24px; fill: currentColor; }
.menu[hidden] { display: none; }
.controls {
  flex: none; display: flex; flex-direction: column; gap: 10px;
  padding: 12px 16px 10px; max-width: 1200px; width: 100%; margin: 0 auto; box-sizing: border-box;
}
.search {
  display: flex; align-items: center; gap: 8px; height: 44px; padding: 0 4px 0 12px;
  border-radius: 22px; background: var(--card-background-color, #fff);
  border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12)); box-sizing: border-box;
}
.search:focus-within { border-color: var(--primary-color, #03a9f4); }
.search > svg { width: 22px; height: 22px; fill: var(--secondary-text-color, #727272); flex: none; }
.search input {
  flex: 1; min-width: 0; height: 100%; border: none; outline: none; background: none;
  color: var(--primary-text-color, #212121); font: inherit; font-size: 16px;
}
.search input::-webkit-search-cancel-button { display: none; }
.search .clear { width: 36px; height: 36px; color: var(--secondary-text-color, #727272); }
.search .clear[hidden] { display: none; }
.row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; }
.seg {
  display: inline-flex; border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12)); border-radius: 18px;
  overflow: hidden; background: var(--card-background-color, #fff);
}
.seg button {
  border: none; background: none; color: var(--primary-text-color, #212121); font: inherit; font-size: 14px;
  height: 34px; padding: 0 14px; cursor: pointer; white-space: nowrap;
}
.seg button + button { border-left: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12)); }
.seg button[aria-pressed="true"] {
  background: var(--primary-color, #03a9f4); color: var(--text-primary-color, #fff);
}
.seg button:disabled { opacity: 0.4; cursor: default; }
.count { font-size: 13px; color: var(--secondary-text-color, #727272); margin-left: auto; white-space: nowrap; }
.scroller {
  flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden; -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
}
.inner { max-width: 1200px; margin: 0 auto; padding: 0 16px 24px; box-sizing: border-box; }
.sizer { position: relative; contain: strict; }
.cell {
  position: absolute; top: 0; left: 0; box-sizing: border-box; padding: 10px 4px 6px;
  display: flex; flex-direction: column; align-items: center; gap: 8px;
  border: none; border-radius: 12px; background: none; color: var(--primary-text-color, #212121);
  font: inherit; cursor: pointer; -webkit-tap-highlight-color: transparent;
}
.cell:hover, .cell:focus-visible { background: var(--secondary-background-color, rgba(127, 127, 127, 0.12)); outline: none; }
/* keyboard focus: a visible ring, not only the hover background */
.cell:focus-visible, .icon-btn:focus-visible { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: -2px; }
/* in the button's own text colour, so it also shows on the selected (primary coloured) segment */
.seg button:focus-visible { outline: 2px solid currentColor; outline-offset: -4px; border-radius: 16px; }
.cell:active { background: rgba(127, 127, 127, 0.22); }
.cell.done { box-shadow: inset 0 0 0 2px var(--primary-color, #03a9f4); }
.cell ha-icon { --mdc-icon-size: 32px; width: 32px; height: 32px; flex: none; color: var(--primary-text-color, #212121); }
.cell .label {
  font-size: 11px; line-height: 14px; color: var(--secondary-text-color, #727272); text-align: center;
  width: 100%; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
}
.message { text-align: center; color: var(--secondary-text-color, #727272); padding: 48px 16px; }
.message[hidden] { display: none; }
.toast {
  position: absolute; left: 50%; bottom: 24px;
  transform: translate(-50%, 16px); opacity: 0; pointer-events: none; transition: opacity 0.15s, transform 0.15s;
  background: var(--primary-text-color, #212121); color: var(--card-background-color, #fff);
  padding: 10px 18px; border-radius: 22px; font-size: 14px; max-width: calc(100% - 48px);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
}
.toast.show { opacity: 1; transform: translate(-50%, 0); }
/* copy failed: the name can be selected (long press / double click) and copied by hand */
.toast.sticky.show { pointer-events: auto; user-select: text; -webkit-user-select: text; cursor: text; white-space: normal; overflow-wrap: anywhere; }
@media (max-width: 600px) {
  .controls { padding: 10px 12px 8px; }
  .inner { padding: 0 8px 24px; }
  .seg button { padding: 0 11px; font-size: 13px; }
  /* own line on phones, wrapped: the hint is longer than a phone is wide */
  .count { width: 100%; margin-left: 0; white-space: normal; }
}
`;

const ConstructorBase = typeof HTMLElement === "undefined" ? class {} : HTMLElement;

export class SFSymbolsPanel extends ConstructorBase {
  constructor() {
    super();
    this._prefs = loadPrefs();
    this._entries = null;
    this._variants = null;
    this._shown = [];
    this._query = "";
    this._cells = new Map(); // index → cell element
    this._pool = [];
    this._metrics = null;
    this._frame = 0;
    this._narrow = false;
    this._text = TEXT.en;
  }

  set hass(hass) {
    // menu button like HA's own ha-menu-button: also when the sidebar is hidden completely, never in
    // kiosk mode or when the Companion app brings its own sidebar
    this._sidebarHidden = hass?.dockedSidebar === "always_hidden";
    this._noMenu = Boolean(hass?.kioskMode || hass?.auth?.external?.config?.hasSidebar);
    this._syncMenu();
    const text = textFor(hass?.locale?.language || hass?.language);
    if (text !== this._text) {
      this._text = text;
      if (this.shadowRoot) this._applyText();
    }
  }

  set narrow(value) {
    this._narrow = Boolean(value);
    this._syncMenu();
  }

  _syncMenu() {
    const menu = this.shadowRoot?.querySelector(".menu");
    if (menu) menu.hidden = this._noMenu || !(this._narrow || this._sidebarHidden);
  }

  connectedCallback() {
    if (!this.shadowRoot) this._build();
    this._resize ??= new ResizeObserver(() => this._layout());
    this._resize.observe(this._scroller);
    // in case the page itself scrolls (the panel taller than the window), follow that as well
    this._onWindowScroll ??= () => this._schedule();
    globalThis.addEventListener?.("scroll", this._onWindowScroll, { passive: true });
    // keep every data chunk while the browser is open (see widenCache), normal limit again afterwards
    this._restoreCache ??= globalThis.sfSymbols?.api?.widenCache?.();
    this._takeUrlQuery();
    if (!this._entries) this._load();
  }

  /**
   * On opening: a search term in the address wins (shared link, back button); without one the
   * current search goes into the address, so the address always matches what is shown.
   */
  _takeUrlQuery() {
    const loc = globalThis.location;
    this._path = loc?.pathname;
    if (!loc) return;
    const query = queryFromUrl(loc.href);
    if (query) {
      this._input.value = query;
      const clear = this.shadowRoot?.querySelector(".clear");
      if (clear) clear.hidden = false;
      clearTimeout(this._debounce);
      this._setQuery(query);
    } else if (this._query) {
      this._syncUrl();
    }
  }

  _scheduleUrl() {
    clearTimeout(this._urlTimer);
    this._urlTimer = setTimeout(() => this._syncUrl(), URL_DEBOUNCE_MS);
  }

  /** Put the search term into the address without a new history entry (only while the panel is open). */
  _syncUrl() {
    clearTimeout(this._urlTimer);
    const loc = globalThis.location;
    if (!loc || loc.pathname !== this._path) return;
    const next = urlWithQuery(loc.href, this._query);
    if (next) globalThis.history?.replaceState(globalThis.history.state, "", next);
  }

  disconnectedCallback() {
    // the address belongs to the next page now
    clearTimeout(this._urlTimer);
    clearTimeout(this._loadTimer);
    this._restoreCache?.();
    this._restoreCache = undefined;
    this._resize?.disconnect();
    globalThis.removeEventListener?.("scroll", this._onWindowScroll);
  }

  _build() {
    const root = this.attachShadow({ mode: "open" });
    root.innerHTML = `
      <style>${STYLE}</style>
      <div class="root">
        <header>
          <button class="icon-btn menu" hidden>${svg(MENU_PATH)}</button>
          <div class="title">SF Symbols</div>
        </header>
        <div class="controls">
          <label class="search">${svg(SEARCH_PATH)}
            <input type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
            <button class="icon-btn clear" hidden>${svg(CLOSE_PATH)}</button>
          </label>
          <div class="row">
            <div class="seg prefix" role="group">
              <button data-value="sf">sf:</button><button data-value="ios">ios:</button>
            </div>
            <div class="seg style" role="group">
              <button data-value=""></button><button data-value="h"></button><button data-value="m"></button>
            </div>
            <span class="count"></span>
          </div>
        </div>
        <div class="scroller"><div class="inner">
          <div class="message"></div>
          <div class="sizer"></div>
        </div></div>
        <div class="toast" role="status" aria-live="polite"></div>
      </div>`;
    this._scroller = root.querySelector(".scroller");
    this._sizer = root.querySelector(".sizer");
    this._input = root.querySelector("input");
    this._message = root.querySelector(".message");
    this._count = root.querySelector(".count");
    this._toast = root.querySelector(".toast");
    this._syncMenu();
    root.querySelector(".menu").addEventListener("click", () => {
      // same event as Home Assistant's own <ha-menu-button>: opens the sidebar on phones
      this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: true, composed: true }));
    });
    const clear = root.querySelector(".clear");
    this._input.addEventListener("keydown", (ev) => {
      if (ev.isComposing) return;
      if (ev.key === "Enter") {
        // copy the first hit without reaching for the mouse
        ev.preventDefault();
        this._setQuery(this._input.value);
        const icon = this._firstIcon();
        if (icon) this._copyName(icon, this._cells.get(0));
      } else if (ev.key === "ArrowDown") {
        // from the search into the symbols, without tabbing past the buttons
        ev.preventDefault();
        this._setQuery(this._input.value);
        this._focusCell(0);
      } else if (ev.key === "Escape" && this._input.value) {
        ev.preventDefault();
        ev.stopPropagation();
        clear.click();
      }
    });
    this._input.addEventListener("input", () => {
      clear.hidden = !this._input.value;
      clearTimeout(this._debounce);
      this._debounce = setTimeout(() => this._setQuery(this._input.value), 80);
    });
    clear.addEventListener("click", (ev) => {
      ev.preventDefault();
      this._input.value = "";
      clear.hidden = true;
      this._setQuery("");
      this._input.focus();
    });
    for (const group of ["prefix", "style"]) {
      root.querySelector(`.seg.${group}`).addEventListener("click", (ev) => {
        const btn = ev.target.closest("button");
        if (!btn || btn.disabled) return;
        this._prefs[group] = btn.dataset.value;
        savePrefs(this._prefs);
        this._syncButtons();
        if (group === "style") this._filter(true);
        else this._refreshCells();
      });
    }
    this._sizer.addEventListener("click", (ev) => {
      const cell = ev.target.closest(".cell");
      if (cell) this._copy(cell);
    });
    this._sizer.addEventListener("keydown", (ev) => {
      if (ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey || !this._metrics) return;
      const cell = ev.target.closest(".cell");
      if (!cell) return;
      const { cols } = this._metrics;
      const rows = Math.floor(this._scroller.clientHeight / ROW_HEIGHT) - 1;
      const next = moveFocus(ev.key, cell._index, cols, this._shown.length, rows);
      if (next !== null) {
        ev.preventDefault();
        this._focusCell(next);
      } else if (ev.key === "ArrowUp") {
        ev.preventDefault(); // first row: back to the search
        this._input.focus();
      }
    });
    this._scroller.addEventListener("scroll", () => this._schedule(), { passive: true });
    this._applyText();
    this._syncButtons();
  }

  _applyText() {
    const t = this._text;
    const root = this.shadowRoot;
    this._input.placeholder = t.search;
    this._input.setAttribute("aria-label", t.search);
    root.querySelector(".menu").setAttribute("aria-label", t.menu);
    root.querySelector(".clear").setAttribute("aria-label", t.clear);
    root.querySelector(".seg.prefix").setAttribute("aria-label", t.prefix);
    root.querySelector(".seg.style").setAttribute("aria-label", t.style);
    const [mono, h, m] = root.querySelectorAll(".seg.style button");
    mono.textContent = t.mono;
    h.textContent = t.h;
    m.textContent = t.m;
    this._updateCount();
    if (!this._entries) this._message.textContent = this._failed ? t.failed : t.loading;
    else this._message.textContent = t.empty;
  }

  _syncButtons() {
    for (const group of ["prefix", "style"]) {
      for (const btn of this.shadowRoot.querySelectorAll(`.seg.${group} button`)) {
        btn.setAttribute("aria-pressed", String(btn.dataset.value === this._prefs[group]));
        if (group === "style" && btn.dataset.value) btn.disabled = !this._variants;
      }
    }
  }

  async _load() {
    const api = globalThis.sfSymbols?.api;
    try {
      if (!api) throw new Error("SF Symbols module not loaded");
      const [list, variants] = await Promise.all([api.getIconList("sf"), (api.getVariants?.() ?? Promise.reject(new Error("old module"))).catch(() => null)]);
      this._entries = buildEntries(list);
      this._variants = variants ? { h: new Set(variants.h), m: new Set(variants.m) } : null;
    } catch (err) {
      this._failed = true;
      this._message.textContent = this._text.failed;
      if (!this._warned) globalThis.console?.warn(`SF Symbols panel: ${err?.message || err}`);
      this._warned = true;
      clearTimeout(this._loadTimer);
      if (retryable(err)) this._loadTimer = setTimeout(() => this._load(), LOAD_RETRY_MS);
      return;
    }
    this._failed = false;
    if (!this._variants) this._prefs.style = "";
    this._syncButtons();
    this._message.textContent = this._text.empty;
    this._filter(true);
  }

  _setQuery(query) {
    if (query === this._query) return;
    this._query = query;
    this._filter(true);
    this._scheduleUrl();
  }

  _filter(toTop) {
    if (!this._entries) return;
    const allowed = this._prefs.style && this._variants ? this._variants[this._prefs.style] : null;
    this._shown = searchEntries(this._entries, this._query, allowed);
    this._message.hidden = this._shown.length > 0;
    this._updateCount();
    if (toTop) this._scroller.scrollTop = 0;
    this._refreshCells();
  }

  _updateCount() {
    if (!this._entries || !this._count) return;
    const t = this._text;
    this._count.textContent = `${t.count(this._shown.length, this._entries.length)} · ${t.hint}`;
  }

  /** Drop every rendered cell (names or variant changed), then draw the visible rows again. */
  _refreshCells() {
    for (const cell of this._cells.values()) this._release(cell);
    this._cells.clear();
    this._layout();
  }

  _layout() {
    if (!this._entries) return;
    const width = this._sizer.clientWidth;
    if (!width) return;
    this._metrics = gridMetrics(width, this._shown.length);
    this._sizer.style.height = `${this._metrics.height}px`;
    this._render(true);
  }

  _schedule() {
    if (this._frame) return;
    this._frame = requestAnimationFrame(() => {
      this._frame = 0;
      this._render(false);
    });
  }

  /** Scroll symbol `i` into view, draw its row and focus it. */
  _focusCell(i) {
    if (!this._metrics || i >= this._shown.length) return;
    const top = Math.floor(i / this._metrics.cols) * ROW_HEIGHT;
    const s = this._scroller;
    if (top < s.scrollTop) s.scrollTop = top;
    else if (top + ROW_HEIGHT > s.scrollTop + s.clientHeight) s.scrollTop = top + ROW_HEIGHT - s.clientHeight;
    this._render(false);
    this._cells.get(i)?.focus({ preventScroll: true });
  }

  _release(cell) {
    cell.remove();
    this._pool.push(cell);
  }

  _render(relayout) {
    const m = this._metrics;
    if (!m) return;
    const view = visibleWindow(
      this._sizer.getBoundingClientRect(),
      this._scroller.getBoundingClientRect(),
      globalThis.innerHeight || this._scroller.clientHeight
    );
    const { start, end } = visibleRange(view.top, view.height, m.cols, this._shown.length);
    for (const [i, cell] of this._cells) {
      if (i < start || i >= end) {
        this._release(cell);
        this._cells.delete(i);
      }
    }
    const { prefix, style } = this._prefs;
    for (let i = start; i < end; i++) {
      let cell = this._cells.get(i);
      if (!cell) {
        cell = this._pool.pop() || this._makeCell();
        const entry = this._shown[i];
        const icon = iconName(prefix, entry.name, style);
        cell.dataset.icon = icon;
        cell._index = i;
        cell.title = icon;
        // screen readers announce the full name that a click copies (prefix and variant included)
        cell.setAttribute("aria-label", icon);
        cell.firstChild.icon = icon;
        // allow line breaks after each "." / "-" of long names
        cell.lastChild.textContent = displayName(prefix, entry.name).replace(/([.-])/g, "$1​");
        clearTimeout(cell._doneTimer);
        cell.classList.remove("done");
        this._sizer.appendChild(cell);
        this._cells.set(i, cell);
        relayout = true;
      }
      if (relayout) {
        const row = Math.floor(i / m.cols);
        const col = i % m.cols;
        cell.style.width = `${m.cellWidth}px`;
        cell.style.height = `${ROW_HEIGHT}px`;
        cell.style.transform = `translate(${col * m.cellWidth}px, ${row * ROW_HEIGHT}px)`;
      }
    }
  }

  _makeCell() {
    const cell = document.createElement("button");
    cell.className = "cell";
    cell.appendChild(document.createElement("ha-icon"));
    const label = document.createElement("span");
    label.className = "label";
    cell.appendChild(label);
    return cell;
  }

  /** Icon name of the first search hit with the current icon set and variant, or null. */
  _firstIcon() {
    const first = this._shown[0];
    return first ? iconName(this._prefs.prefix, first.name, this._prefs.style) : null;
  }

  _copy(cell) {
    return this._copyName(cell.dataset.icon, cell);
  }

  async _copyName(name, cell) {
    if (cell) {
      // mark before the await: the cell may be reused for another symbol while copying
      cell.classList.add("done");
      clearTimeout(cell._doneTimer);
      cell._doneTimer = setTimeout(() => cell.classList.remove("done"), 1200);
    }
    const ok = await copyText(name, globalThis.navigator, globalThis.document);
    if (!ok && cell?.dataset.icon === name) cell.classList.remove("done");
    this._showToast(ok ? this._text.copied(name) : this._text.copyFailed(name), !ok);
  }

  _showToast(message, sticky = false) {
    this._toast.textContent = message;
    this._toast.classList.toggle("sticky", sticky);
    this._toast.classList.add("show");
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => this._toast.classList.remove("show"), sticky ? TOAST_FAILED_MS : TOAST_MS);
  }
}

if (typeof window !== "undefined" && window.customElements && !window.customElements.get("sf-symbols-panel")) {
  window.customElements.define("sf-symbols-panel", SFSymbolsPanel);
}
