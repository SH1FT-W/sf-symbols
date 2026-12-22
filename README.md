<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme-title-dark.webp" />
  <img src="docs/images/readme-title-light.webp" alt="SF Symbols: Apple's SF Symbols as icons in Home Assistant. 9,723 symbols. Hierarchical and multicolor. sf: and ios: prefixes." />
</picture>

[![Version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FSH1FT-W%2Fsf-symbols%2Fmain%2Fcustom_components%2Fsf_symbols%2Fmanifest.json&query=%24.version&label=version&style=flat-square&color=3D8BFF&labelColor=111111)](https://github.com/SH1FT-W/sf-symbols/releases/latest)
[![Home Assistant](https://img.shields.io/badge/Home%20Assistant-2026.9%2B-3D8BFF?style=flat-square&labelColor=111111&logo=homeassistant&logoColor=white)](https://www.home-assistant.io)
[![Marketplace](https://img.shields.io/badge/Marketplace-default-3D8BFF?style=flat-square&labelColor=111111)](https://hacs.xyz)

<a href="https://sh1ft-w.github.io/sf-symbols"><b>Website</b></a>&emsp;<a href="#get-started">Get started</a>&emsp;<a href="#use">Use</a>&emsp;<a href="#good-to-know">Good to know</a>&emsp;<a href="CHANGELOG.md">Changelog</a>

</div>

<br/>

Apple's SF Symbols as icons everywhere in Home Assistant: **9,723 symbols of SF Symbols 27.3**, in monochrome, hierarchical and multicolor, with an icon picker that also understands German smart-home words. It replaces [Cupertino Icons](https://github.com/menahishayan/HomeAssistant-Cupertino-Icons) without changing any dashboard, entity or Casora setting.

The symbol data is generated on a Mac from Apple's SF Symbols app and belongs to Apple. It is not covered by the MIT license of the code, and Apple's brand symbols are not included.

## What you get

|  | `sf:` | `ios:` |
|:--|:--|:--|
| Names | Apple's, e.g. `sf:lamp.floor` | Cupertino's, e.g. `ios:lamp-floor` |
| Symbols | all 9,723; renamed Apple symbols resolve through Apple's alias tables | every Cupertino Icons 5.0.1 name (6,945) |
| Frame | one square for all, like MDI, so symbols line up with MDI icons | tight, like Cupertino |
| Found in the picker by | name, Apple's keywords and categories, German terms | name |
| Variants `#hierarchical`, `#multicolor` | ✓ | ✓ |
| Best for | new icons | dashboards that already use Cupertino |

**New in 26.12:** the symbols of SF Symbols 27.3 and a search that knows more smart-home words. **Since 26.11:** a symbol browser in the sidebar. Search every symbol, switch between `sf:` and `ios:` and the variants, and click to copy the name (or press Enter for the first hit). Every change is in the [changelog](CHANGELOG.md) (entries before 26.11.2 in German).

<a id="get-started"></a><a id="install"></a><a id="set-up"></a>
## Get started

[![Open in the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=SH1FT-W&repository=sf-symbols&category=integration)

1. **Install it.** Search for **SF Symbols** under **Settings > Marketplace** (called HACS before Home Assistant 2026.11), download it and restart Home Assistant.
2. **Add the integration.** **Settings > Devices & services > Add integration > SF Symbols**, confirm.
3. **Reload the browser tab.** If icons stay empty, reload a second time; the browser may still have the old page cached.
4. **Remove Cupertino Icons** when the repair notice asks. Until then `ios:` keeps working, but the variants only work once Cupertino Icons is gone, because its own module still draws those suffixes its way.

<details>
<summary>Install by hand</summary>

1. Copy `custom_components/sf_symbols` into `/config/custom_components/`.
2. Restart Home Assistant.

</details>

<a id="use"></a>
## Use

| Where | What |
|:--|:--|
| Any icon field | `sf:` or `ios:` names, chosen in the icon picker. Multi-word searches work in natural order ("floor lamp" finds `lamp.floor`), everyday smart-home words too, in English ("roller shutter", "heat pump") and German ("Stehlampe", "Küche", "Kaffeemaschine"). |
| `#hierarchical` (`#h`), `#multicolor` (`#m`) | Appended to a name, e.g. `sf:cloud.sun.fill#multicolor`. 6,593 symbols have hierarchical layers, 2,834 multicolor; the rest stay monochrome. Cupertino's `#color`, `#invert` and `#fullcolor` draw monochrome, as before. |
| Sidebar: **SF Symbols** | The symbol browser, for administrators. Follows the light and dark theme and works on phones. Arrow keys move through the symbols, Enter copies. The search is part of the address (`/sf-symbols?q=lamp`), so a search can be bookmarked or shared as a link. Turn it off under **Configure** with *Show symbol browser in the sidebar*; icons keep working. |
| CSS variable `--sf-symbols-white` | White parts of multicolor symbols use the text colour so they stay visible in light themes. Set `#ffffff` for Apple's white. |

```yaml
type: tile
entity: weather.home
icon: sf:cloud.sun.fill#multicolor
```

<a id="good-to-know"></a>
## Good to know

- Setup, options, the repair notice and the symbol browser speak English, German, French, Dutch, Spanish, Italian and simplified Chinese, following your Home Assistant language. Search terms are Apple's English keywords plus everyday smart-home words in English and German.
- The picker lists every symbol twice (`ios:` and `sf:`), because Home Assistant shows every icon set.
- The picker and the symbol browser list 8,284 symbols. The other 1,439 are language versions of the same symbols (Arabic or Hindi digits, Japanese letters and so on, e.g. `sf:character.ja`); they work when typed by name but are left out of the lists so each symbol shows up once.
- Hierarchical and multicolor colours come from a small hook into Home Assistant's `ha-svg-icon`. If a frontend update breaks it, the icons fall back to Home Assistant's own two-tone rendering.
- Variable values (e.g. `wifi` at 50 %), animations and gradients are not supported. The image inside `apple.writing.tools` is left out.
- The symbol data is only served with a Home Assistant login. On the login page or with an expired session icons stay empty until you are logged in.

<details>
<summary>Troubleshooting</summary>

- **Icons are empty.** After a restart of Home Assistant or a lost connection they come back by themselves within a few minutes. Otherwise reload the browser, if needed twice because of the cache, and check that the integration is set up.
- **Symbol browser missing.** It is only shown to administrators and can be turned off in the options. After an update, reload the browser.
- **Copy does not work.** Browsers only allow the clipboard on HTTPS or through a fallback; if both are blocked, the message shows the name for 10 seconds so you can select and copy it by hand.
- **Unknown name.** The browser console shows `SF Symbols: unknown icon …` once per name.
- **Variants stay monochrome.** Remove Cupertino Icons.
- **Diagnostics** (integration page, three dots, Download diagnostics) show the symbol set version, counts and the module URL.

</details>

<details>
<summary>Remove</summary>

1. Delete the integration under **Settings > Devices & services**.
2. Remove SF Symbols in the Marketplace (or delete `/config/custom_components/sf_symbols`) and restart Home Assistant.

Icons using `sf:` or `ios:` are empty afterwards.

</details>

<details>
<summary>How it works</summary>

| Part | Does |
|:--|:--|
| Loader module | Public, because browsers load it before login. Fetches the symbol data with the logged-in user's token, also in the Companion app. |
| Symbol data | Outlines in 256 gzip chunks (about 20 KB each) plus `index.json` and `variants.json`, loaded on demand, cached for a year. Only with a login (401 otherwise). |
| Versioned URLs | The version is in the URL of the modules, so an update reaches every browser at once. The symbol data has its own version and is only loaded again when the symbols change. |
| `tools/build_icons.py` | On macOS with the SF Symbols app: macOS draws every symbol in all three modes into vector PDFs (`tools/render_symbols.swift`), the script turns Apple's masks into plain SVG paths and adds names, aliases and keywords. About 25 seconds. |

`uv run tools/preview.py out.png lamp.floor house` renders a contact sheet for a visual check. A data update means running the script after a new SF Symbols app and bumping the version.

</details>

## License

The code (integration, frontend module, tools) is [MIT](LICENSE). The symbol data in `custom_components/sf_symbols/data/` is generated from Apple's SF Symbols app; SF Symbols are the property of Apple Inc. and subject to [Apple's license terms](https://developer.apple.com/sf-symbols/), not the MIT license. Details in [`NOTICE`](NOTICE).

<sub>This project is not affiliated with or endorsed by Apple Inc.</sub>

<br/>

<div align="center">
<a href="https://sh1ft-w.github.io"><img src="https://sh1ft-w.github.io/readme/footer.png" width="640" alt="All SH1FT-W projects"></a>
<br/>
<sub>More open source for Home Assistant and the Mac at <a href="https://sh1ft-w.github.io">sh1ft-w.github.io</a></sub>
<br/>
<sub>Like this project? <a href="https://buymeacoffee.com/sh1ft_w">Buy me a coffee</a></sub>
</div>
