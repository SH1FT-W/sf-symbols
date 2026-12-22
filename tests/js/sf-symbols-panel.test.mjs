// Symbol browser (sidebar panel): search, names, virtual grid maths, copying – against the real index.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { mock, test } from "node:test";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";

import { createSFSymbols } from "../../custom_components/sf_symbols/frontend/sf-symbols.js";
import {
  buildEntries,
  copyText,
  displayName,
  gridMetrics,
  iconName,
  LOAD_RETRY_MS,
  moveFocus,
  normalizeQuery,
  QUERY_PARAM,
  queryFromUrl,
  SFSymbolsPanel,
  searchEntries,
  textFor,
  URL_DEBOUNCE_MS,
  urlWithQuery,
  visibleRange,
  visibleWindow,
} from "../../custom_components/sf_symbols/frontend/sf-symbols-panel.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const DATA = join(HERE, "../../custom_components/sf_symbols/data");
const api = createSFSymbols({
  base: "/t/",
  fetchJson: async (url) => JSON.parse(gunzipSync(readFileSync(join(DATA, `${url.slice(3)}.gz`))).toString("utf8")),
});
const entries = buildEntries(await api.getIconList("sf"));
const names = (q, allowed, n = 5) => searchEntries(entries, q, allowed).slice(0, n).map((e) => e.name);

test("panel names: sf with dots, ios with dashes, variant suffix", () => {
  assert.equal(displayName("ios", "cloud.sun.fill"), "cloud-sun-fill");
  assert.equal(displayName("sf", "cloud.sun.fill"), "cloud.sun.fill");
  assert.equal(iconName("sf", "house.fill"), "sf:house.fill");
  assert.equal(iconName("ios", "house.fill", "h"), "ios:house-fill#hierarchical");
  assert.equal(iconName("sf", "cloud.sun.fill", "m"), "sf:cloud.sun.fill#multicolor");
  assert.equal(iconName("sf", "x", "nope"), "sf:x");
});

test("panel search: query normalised like an icon name", () => {
  assert.equal(normalizeQuery("  Floor Lamp "), "floor.lamp");
  assert.equal(normalizeQuery("ios:lamp-floor#multicolor"), "lamp.floor");
  assert.equal(normalizeQuery("sf:house.fill"), "house.fill");
  assert.equal(normalizeQuery("-- a__b --"), "a.b");
  assert.equal(normalizeQuery(undefined), "");
});

test("panel search: exact names first, natural word order, German terms", () => {
  assert.equal(entries.length, 8284);
  assert.deepEqual(searchEntries(entries, ""), entries);
  assert.deepEqual(names("house", null, 2), ["house", "house.fill"]);
  assert.equal(names("sf:house.fill")[0], "house.fill");
  assert.equal(names("ios:lamp-floor")[0], "lamp.floor");
  assert.deepEqual(names("floor lamp", null, 2), ["lamp.floor", "lamp.floor.fill"]);
  assert.ok(names("stehlampe", null, 10).includes("lamp.floor"));
  assert.ok(names("glühbirne", null, 10).includes("lightbulb"));
  assert.ok(names("rollladen", null, 20).some((n) => n.startsWith("blinds.horizontal")));
  assert.deepEqual(names("gibt es nicht xyz"), []);
  // name parts rank before keyword-only hits
  const lamp = searchEntries(entries, "lamp").map((e) => e.name);
  assert.ok(lamp.indexOf("lamp.floor") < lamp.indexOf("lightbulb"));
});

test("panel search: whole words before names that only contain the letters", () => {
  assert.equal(names("Mond", null, 1)[0], "moon", "not diamond");
  assert.match(names("Bad", null, 1)[0], /^(toilet|bathtub|shower|spigot)/, "not badge");
  assert.equal(names("Auto", null, 1)[0].startsWith("auto"), true, "Apple's own names keep going first");
  assert.ok(names("Ventil", null, 1)[0].startsWith("spigot"), "not the start of Ventilator");
  // Unfinished words still find what they found before
  assert.ok(names("roll", null, 50).some((n) => n.startsWith("roller.shade")));
});

test("panel search: everyday smart-home words find something, German and English", () => {
  const words = {
    de: `Küche Bad Schlafzimmer Wohnzimmer Esszimmer Kinderzimmer Büro Keller Flur Haustür Gartentor Kaffeemaschine
      Lichterkette Dimmer Szene Kino Kamin Kerze Weihnachtsbaum Urlaub Abwesend Anwesend Wartung Waage Pumpe Ventil Öl
      Wärmepumpe Rasenmäher Mähroboter Pollen Recycling Gesperrt Wandtablet Feuerlöscher Steckdosenleiste`,
    en: `kitchen bathroom bedroom basement shutter leak presence recycling pollen meter dimmer candle christmas wallbox
      away garbage laundry`,
  };
  for (const w of `${words.de} ${words.en}`.split(/\s+/)) assert.ok(names(w).length, w);
  for (const w of ["roller shutter", "window blind", "heat pump", "lawn mower", "smoke detector", "solar panel",
    "front door", "coffee machine", "gelber sack"]) assert.ok(names(w).length, w);
  assert.ok(!names("Lichtleiste", null, 99).includes("poweroutlet.strip"));
});

test("browser opens with things, symbols that start with a number come last", () => {
  assert.doesNotMatch(entries[0].name, /^\d/);
  assert.match(entries.at(-1).name, /^\d/);
  assert.equal(new Set(entries.map((e) => e.name)).size, entries.length);
});

test("panel search: variant filter limits the list", async () => {
  const variants = { m: new Set(["cloud.sun.fill", "house.fill"]) };
  assert.deepEqual(names("", variants.m, 10), ["cloud.sun.fill", "house.fill"]);
  assert.deepEqual(names("house", variants.m), ["house.fill"]);
});

test("panel search: fast enough for every keystroke", () => {
  const start = performance.now();
  for (const q of ["l", "la", "lam", "lamp", "lamp f", "heizung", "arrow up circle"]) searchEntries(entries, q);
  assert.ok(performance.now() - start < 300, "7 searches over 8284 symbols");
});

test("virtual grid: columns from the width, only visible rows rendered", () => {
  assert.deepEqual(gridMetrics(880, 8091, 88, 96), { cols: 10, cellWidth: 88, rows: 810, height: 77760 });
  assert.equal(gridMetrics(358, 10, 88).cols, 4); // iPhone width minus padding
  assert.equal(gridMetrics(50, 10, 88).cols, 1);
  assert.deepEqual(gridMetrics(400, 0, 88), { cols: 4, cellWidth: 100, rows: 0, height: 0 });
  // top: rows 0..(viewport/rowHeight + overscan)
  assert.deepEqual(visibleRange(0, 960, 10, 8091, 96, 3), { start: 0, end: 130 });
  // far down: overscan above and below
  assert.deepEqual(visibleRange(96 * 100, 960, 10, 8091, 96, 3), { start: 970, end: 1130 });
  // end of the list never goes past count
  assert.deepEqual(visibleRange(96 * 808, 960, 10, 8091, 96, 3), { start: 8050, end: 8091 });
  assert.deepEqual(visibleRange(0, 960, 4, 0), { start: 0, end: 0 });
  // grid not visible at all (scrolled away): only the overscan rows near the top
  assert.deepEqual(visibleRange(-5000, 0, 10, 8091, 96, 3), { start: 0, end: 30 });
});

test("virtual grid: visible window whether the scroller or the page scrolls", () => {
  // scroller below the controls (top 170), grid scrolled 960 px up inside it
  assert.deepEqual(visibleWindow({ top: -790 }, { top: 170, bottom: 860 }, 860), { top: 960, height: 690 });
  // panel taller than the window (no fixed height): the window cuts the scroller
  assert.deepEqual(visibleWindow({ top: -4000 }, { top: -4170, bottom: 70000 }, 860), { top: 4000, height: 860 });
  // scroller entirely below the window
  assert.equal(visibleWindow({ top: 900 }, { top: 900, bottom: 2000 }, 860).height, 0);
});

test("copy: clipboard API, textarea fallback over plain http, failure reported", async () => {
  const written = [];
  assert.equal(await copyText("sf:house", { clipboard: { writeText: async (t) => written.push(t) } }), true);
  assert.deepEqual(written, ["sf:house"]);

  const doc = {
    commands: [],
    body: { appendChild: (el) => (doc.appended = el) },
    createElement: () => ({
      style: {},
      setAttribute() {},
      select() {},
      setSelectionRange(a, b) {
        doc.range = [a, b];
      },
      remove() {
        doc.removed = true;
      },
    }),
    execCommand(cmd) {
      this.commands.push([cmd, this.appended.value]);
      return true;
    },
  };
  // no clipboard API (insecure context) → textarea
  assert.equal(await copyText("ios:lamp-floor", {}, doc), true);
  assert.deepEqual(doc.commands, [["copy", "ios:lamp-floor"]]);
  assert.deepEqual(doc.range, [0, 14], "explicit selection range for iOS");
  assert.equal(doc.removed, true);
  // clipboard API rejects (no permission) → textarea as well
  const denied = { clipboard: { writeText: async () => Promise.reject(new Error("denied")) } };
  assert.equal(await copyText("sf:x", denied, doc), true);
  // nothing works → false, no exception
  assert.equal(await copyText("sf:x", {}, { createElement: () => { throw new Error("no DOM"); } }), false);
});

test("panel texts: German for German users, English otherwise", () => {
  assert.equal(textFor("de").search, "Symbole suchen");
  assert.equal(textFor("de-CH").mono, "Einfarbig");
  assert.equal(textFor("ja").search, "Search symbols");
  assert.equal(textFor(undefined).copied("sf:a"), "Copied sf:a");
  assert.match(textFor("en").count(5, 8091), /^5 of 8.?091$/);
});

test("browser keeps every chunk while open: one fetch per chunk, not one per cell", async () => {
  const seen = [];
  const local = createSFSymbols({
    base: "/t/",
    fetchJson: async (url) => {
      seen.push(url);
      return JSON.parse(gunzipSync(readFileSync(join(DATA, `${url.slice(3)}.gz`))).toString("utf8"));
    },
  });
  const restore = local.widenCache();
  // one desktop screen with overscan, in index order (names spread over ~140 chunks by hash)
  await Promise.all(entries.slice(0, 180).map((e) => local.getIcon("sf", e.name)));
  for (const e of entries.slice(0, 180)) await local.getIcon("sf", e.name);
  // variant mode: outline + layer chunk per cell, the whole list once
  for (const e of entries) await local.getIcon("sf", `${e.name}#hierarchical`);
  assert.equal(seen.length, new Set(seen).size, "no chunk fetched twice");
  assert.ok(seen.filter((u) => u.includes("/v/")).length > 200);
  // a second open browser keeps the wide limit until the last one closes
  const restore2 = local.widenCache();
  restore();
  assert.ok(local.chunks.max >= 512);
  restore2();
  restore2(); // twice is harmless
  assert.equal(local.chunks.max, 48);
  assert.ok(local.chunks.size <= 48);
});

// Minimal stand-ins for the DOM parts _copy/_showToast touch (the panel's other methods need a browser).
function fakeClassList() {
  const set = new Set();
  return { add: (c) => set.add(c), remove: (c) => set.delete(c), contains: (c) => set.has(c), toggle: (c, on) => (on ? set.add(c) : set.delete(c)) };
}

test("failed copy keeps the name on screen long enough to read and select it", async () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const panel = new SFSymbolsPanel();
    panel._toast = { textContent: "", classList: fakeClassList() };
    const cell = { dataset: { icon: "sf:cloud.sun.fill#multicolor" }, classList: fakeClassList() };
    // no clipboard and no DOM (as with a blocked clipboard on plain http): copying fails
    await panel._copy(cell);
    assert.match(panel._toast.textContent, /sf:cloud\.sun\.fill#multicolor/);
    assert.ok(panel._toast.classList.contains("sticky"), "failure toast is selectable");
    mock.timers.tick(5000);
    assert.ok(panel._toast.classList.contains("show"), "still visible after 5 s");
    mock.timers.tick(10000);
    assert.ok(!panel._toast.classList.contains("show"));
  } finally {
    mock.timers.reset();
  }
});

test("successful copy shows a short confirmation", async () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const saved = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  Object.defineProperty(globalThis, "navigator", { value: { clipboard: { writeText: async () => {} } }, configurable: true });
  try {
    const panel = new SFSymbolsPanel();
    panel._toast = { textContent: "", classList: fakeClassList() };
    await panel._copy({ dataset: { icon: "sf:house" }, classList: fakeClassList() });
    assert.equal(panel._toast.textContent, "Copied sf:house");
    assert.ok(!panel._toast.classList.contains("sticky"));
    mock.timers.tick(2000);
    assert.ok(!panel._toast.classList.contains("show"));
  } finally {
    if (saved) Object.defineProperty(globalThis, "navigator", saved);
    mock.timers.reset();
  }
});

test("Enter in the search copies the first hit in the current icon set and variant", () => {
  const panel = new SFSymbolsPanel();
  panel._entries = entries;
  panel._shown = searchEntries(entries, "lamp floor");
  panel._prefs = { prefix: "ios", style: "m" };
  panel._cells = new Map();
  assert.equal(panel._firstIcon(), "ios:lamp-floor#multicolor");
  panel._shown = [];
  assert.equal(panel._firstIcon(), null);
});

test("panel texts: French, Dutch, Spanish, Italian and simplified Chinese, complete", () => {
  const en = textFor("en");
  assert.equal(textFor("fr").search, "Rechercher des symboles");
  assert.equal(textFor("nl-BE").mono, "Eenkleurig");
  assert.equal(textFor("es-419").clear, "Borrar búsqueda");
  assert.equal(textFor("it").m, "Multicolore");
  assert.equal(textFor("zh-Hans").search, "搜索符号");
  assert.equal(textFor("zh-CN").search, "搜索符号");
  // traditional Chinese readers get English, not simplified characters
  assert.equal(textFor("zh-Hant"), en);
  assert.equal(textFor("zh-TW"), en);
  for (const lang of ["de", "fr", "nl", "es", "it", "zh"]) {
    const t = textFor(lang);
    assert.notEqual(t, en, lang);
    assert.deepEqual(Object.keys(t).sort(), Object.keys(en).sort(), lang);
    for (const [key, value] of Object.entries(t)) {
      assert.equal(typeof value, typeof en[key], `${lang}.${key}`);
      if (typeof value === "function") {
        assert.match(value(5, 8091), /5|8.?091/, `${lang}.${key}`);
        assert.ok(!value(5, 8091).includes("undefined"), `${lang}.${key}`);
      } else {
        assert.ok(value.length > 0, `${lang}.${key}`);
      }
    }
    assert.ok(t.copied("sf:house").includes("sf:house"), lang);
    assert.ok(t.copyFailed("sf:house").includes("sf:house"), lang);
  }
});

test("search term in the address: read, set, removed, other parts kept", () => {
  assert.equal(QUERY_PARAM, "q");
  assert.equal(queryFromUrl("https://ha.local/sf-symbols?q=lamp"), "lamp");
  assert.equal(queryFromUrl("https://ha.local/sf-symbols?q=floor%20lamp"), "floor lamp");
  assert.equal(queryFromUrl("https://ha.local/sf-symbols?q=Stehlampe&x=1"), "Stehlampe");
  assert.equal(queryFromUrl("https://ha.local/sf-symbols"), "");
  assert.equal(queryFromUrl("https://ha.local/sf-symbols?q=%20%20"), "");
  assert.equal(urlWithQuery("https://ha.local/sf-symbols", "lamp"), "/sf-symbols?q=lamp");
  assert.equal(urlWithQuery("https://ha.local/sf-symbols?q=lamp", "lamp"), null, "unchanged: no call");
  assert.equal(urlWithQuery("https://ha.local/sf-symbols?q=lamp", " "), "/sf-symbols");
  assert.equal(urlWithQuery("https://ha.local/sf-symbols?x=1#a", "sf:cloud.sun.fill#multicolor"), "/sf-symbols?x=1&q=sf%3Acloud.sun.fill%23multicolor#a");
  assert.equal(queryFromUrl(`https://ha.local${urlWithQuery("https://ha.local/sf-symbols", "sf:cloud.sun.fill#multicolor")}`), "sf:cloud.sun.fill#multicolor");
  assert.equal(urlWithQuery("not a url", "lamp"), null);
});

/** location and history stand-ins: replaceState only, a pushState would fail the test. */
function fakeAddress(href) {
  const calls = [];
  const loc = new URL(href);
  const history = {
    state: { root: true },
    replaceState(state, _title, url) {
      calls.push({ state, url });
      const next = new URL(url, loc.href);
      loc.href = next.href;
    },
    pushState() {
      throw new Error("pushState floods the history");
    },
  };
  return { loc, history, calls };
}

function withAddress(href, fn) {
  const saved = { location: Object.getOwnPropertyDescriptor(globalThis, "location"), history: Object.getOwnPropertyDescriptor(globalThis, "history") };
  const fake = fakeAddress(href);
  Object.defineProperty(globalThis, "location", { value: fake.loc, configurable: true });
  Object.defineProperty(globalThis, "history", { value: fake.history, configurable: true });
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    return fn(fake);
  } finally {
    mock.timers.reset();
    for (const [key, desc] of Object.entries(saved)) {
      if (desc) Object.defineProperty(globalThis, key, desc);
      else delete globalThis[key];
    }
  }
}

test("typing updates the address once after a pause, without new history entries", () => {
  withAddress("https://ha.local/sf-symbols", ({ loc, calls }) => {
    const panel = new SFSymbolsPanel();
    panel._input = { value: "" };
    panel._takeUrlQuery();
    for (const q of ["l", "la", "lam", "lamp"]) {
      panel._setQuery(q);
      mock.timers.tick(100);
    }
    assert.equal(calls.length, 0, "no update while typing");
    mock.timers.tick(URL_DEBOUNCE_MS);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, "/sf-symbols?q=lamp");
    assert.deepEqual(calls[0].state, { root: true }, "HA's history state kept");
    assert.equal(loc.href, "https://ha.local/sf-symbols?q=lamp");
    panel._setQuery("");
    mock.timers.tick(URL_DEBOUNCE_MS);
    assert.equal(loc.href, "https://ha.local/sf-symbols");
  });
});

test("a shared link opens the browser with its search", () => {
  withAddress("https://ha.local/sf-symbols?q=Stehlampe", ({ calls }) => {
    const panel = new SFSymbolsPanel();
    panel._entries = entries;
    panel._prefs = { prefix: "sf", style: "" };
    panel._message = {};
    panel._updateCount = () => {};
    panel._refreshCells = () => {};
    panel._scroller = {};
    panel._input = { value: "" };
    panel._takeUrlQuery();
    assert.equal(panel._input.value, "Stehlampe");
    assert.equal(panel._query, "Stehlampe");
    assert.equal(panel._firstIcon(), "sf:lamp.floor");
    mock.timers.tick(URL_DEBOUNCE_MS);
    assert.equal(calls.length, 0, "address already right");
  });
});

test("address left alone once the browser is closed or another page is shown", () => {
  withAddress("https://ha.local/sf-symbols", ({ loc, calls }) => {
    const panel = new SFSymbolsPanel();
    panel._input = { value: "" };
    panel._takeUrlQuery();
    panel._setQuery("lamp");
    panel.disconnectedCallback();
    mock.timers.tick(URL_DEBOUNCE_MS);
    assert.equal(calls.length, 0, "timer cancelled on close");
    panel._setQuery("house");
    loc.href = "https://ha.local/lovelace/0";
    mock.timers.tick(URL_DEBOUNCE_MS);
    assert.equal(calls.length, 0, "never writes into another page's address");
  });
});

test("coming back without a search term in the address restores it from the open search", () => {
  withAddress("https://ha.local/sf-symbols", ({ loc }) => {
    const panel = new SFSymbolsPanel();
    panel._input = { value: "lamp" };
    panel._query = "lamp";
    panel._takeUrlQuery();
    assert.equal(loc.href, "https://ha.local/sf-symbols?q=lamp");
  });
});

test("screen readers hear the full name a click copies, with icon set and variant", () => {
  const panel = new SFSymbolsPanel();
  panel._shown = searchEntries(entries, "lamp floor").slice(0, 2);
  panel._prefs = { prefix: "ios", style: "m" };
  panel._metrics = gridMetrics(400, panel._shown.length);
  panel._sizer = { getBoundingClientRect: () => ({ top: 0 }), appendChild() {} };
  panel._scroller = { getBoundingClientRect: () => ({ top: 0, bottom: 500 }), clientHeight: 500 };
  const fakeCell = () => {
    const attrs = {};
    return {
      attrs,
      dataset: {},
      style: {},
      classList: fakeClassList(),
      firstChild: {},
      lastChild: {},
      setAttribute: (k, v) => {
        attrs[k] = v;
      },
    };
  };
  panel._pool = [fakeCell(), fakeCell()];
  panel._render(true);
  assert.deepEqual(
    [...panel._cells.values()].map((c) => c.attrs["aria-label"]),
    ["ios:lamp-floor#multicolor", "ios:lamp-floor-fill#multicolor"]
  );
});

test("keyboard focus shows a ring on symbols and buttons, not only the hover background", () => {
  const source = readFileSync(join(HERE, "../../custom_components/sf_symbols/frontend/sf-symbols-panel.js"), "utf8");
  for (const selector of [".cell:focus-visible", ".seg button:focus-visible", ".icon-btn:focus-visible"]) {
    const rule = source.split("\n").find((line) => line.includes(selector) && line.includes("outline: 2px"));
    assert.ok(rule, `${selector} has a visible outline`);
  }
});

test("phones: the count and hint line wraps instead of running off the screen", () => {
  const source = readFileSync(join(HERE, "../../custom_components/sf_symbols/frontend/sf-symbols-panel.js"), "utf8");
  const narrow = source.slice(source.indexOf("@media (max-width: 600px)"));
  const rule = narrow.split("\n").find((line) => line.trim().startsWith(".count"));
  assert.match(rule, /white-space: normal/);
});

test("arrow keys: move by cell, row and page, stop at the edges", () => {
  // 10 symbols in 4 columns: rows 0-3, 4-7, 8-9
  const at = (key, i, rows) => moveFocus(key, i, 4, 10, rows);
  assert.equal(at("ArrowRight", 3), 4);
  assert.equal(at("ArrowLeft", 0), null);
  assert.equal(at("ArrowRight", 9), null);
  assert.equal(at("ArrowDown", 1), 5);
  assert.equal(at("ArrowDown", 7), 9, "into the shorter last row");
  assert.equal(at("ArrowDown", 8), null);
  assert.equal(at("ArrowUp", 2), null, "first row: the panel goes back to the search");
  assert.equal(at("PageDown", 1, 2), 9);
  assert.equal(at("PageUp", 9, 1), 5);
  assert.equal(at("PageUp", 5, 0), 1);
  assert.equal(at("Home", 7), 0);
  assert.equal(at("End", 0), 9);
  assert.equal(at("a", 0), null);
});

test("symbol data unreachable: the browser tries again by itself, not after a rejected login", async () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const saved = globalThis.sfSymbols;
  const warn = mock.method(console, "warn", () => {});
  let status;
  let calls = 0;
  globalThis.sfSymbols = {
    api: {
      getIconList: async () => {
        calls++;
        throw Object.assign(new Error("down"), { status });
      },
      getVariants: async () => ({ h: [], m: [] }),
    },
  };
  const settle = async () => {
    for (let i = 0; i < 10; i++) await Promise.resolve();
  };
  try {
    const panel = new SFSymbolsPanel();
    panel._message = {};
    await panel._load();
    assert.match(panel._message.textContent, /Trying again/);
    mock.timers.tick(LOAD_RETRY_MS);
    await settle();
    assert.equal(calls, 2);
    status = 401;
    mock.timers.tick(LOAD_RETRY_MS);
    await settle();
    mock.timers.tick(LOAD_RETRY_MS);
    await settle();
    assert.equal(calls, 3);
    assert.equal(warn.mock.callCount(), 1);
  } finally {
    globalThis.sfSymbols = saved;
    warn.mock.restore();
    mock.timers.reset();
  }
});

test("nothing found: languages without own search terms are told what the search understands", () => {
  for (const lang of ["fr", "nl", "es", "it", "zh-Hans"]) assert.match(textFor(lang).empty, /lamp/, lang);
  assert.ok(searchEntries(entries, "lamp").length > 0);
});

test("copy fallback gives the focus back to the symbol inside the panel", async () => {
  const calls = [];
  const cell = { focus: (o) => calls.push(["focus", o]) };
  const area = { style: {}, setAttribute() {}, select() {}, setSelectionRange() {}, remove: () => calls.push(["remove"]) };
  const doc = {
    activeElement: { shadowRoot: { activeElement: { shadowRoot: { activeElement: cell } } } },
    createElement: () => area,
    body: { appendChild() {} },
    execCommand: () => true,
  };
  assert.equal(await copyText("sf:house", {}, doc), true);
  assert.deepEqual(calls, [["remove"], ["focus", { preventScroll: true }]]);
});
