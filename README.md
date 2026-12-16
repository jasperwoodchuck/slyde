<h1 align="center">Slyde</h1>

<p align="center">
  <b>A readable-line-width slider for your Obsidian status bar.</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Obsidian-Plugin-7C3AED?style=flat-square&logo=obsidian&logoColor=white&labelColor=1F2937" alt="Obsidian plugin">
  <img src="https://img.shields.io/github/v/release/jasperwoodchuck/slyde?style=flat-square&color=2563EB&labelColor=1F2937" alt="Release">
  <img src="https://img.shields.io/github/downloads/jasperwoodchuck/slyde/total?style=flat-square&color=16A34A&labelColor=1F2937" alt="Downloads">
  <img src="https://img.shields.io/badge/License-Apache%202.0-F59E0B?style=flat-square&labelColor=1F2937" alt="License: Apache 2.0">
  <img src="https://img.shields.io/badge/Built%20with-Bun-F472B6?style=flat-square&logo=bun&logoColor=white&labelColor=1F2937" alt="Built with Bun">
</p>

<p align="center">
  <a href="#features">Features</a> &middot;
  <a href="#usage">Usage</a> &middot;
  <a href="#settings">Settings</a> &middot;
  <a href="#installation">Installation</a> &middot;
  <a href="#license">License</a>
</p>

## Features

|                        |                                                                         |
| ---------------------- | ----------------------------------------------------------------------- |
| **Status bar slider**  | Set the line width of the active Markdown view without opening settings |
| **Adaptive range**     | Follows the available width of the current editor or preview            |
| **Full width mode**    | Activates automatically when the slider hits the view's maximum         |
| **Double-click reset** | Restores your configured default width                                  |
| **Persistent**         | Settings survive across Obsidian sessions                               |

## Usage

1. Open a Markdown note in editing or reading mode.
2. Drag the slider in the status bar to adjust the line width. The label displays the current width in pixels, or `Full width` when set to the maximum.
3. Click the width label to reset it to the default width.

**Note:** Readable line length must be enabled in Editor settings for the slider to work.

## Settings

Open **Settings → Community plugins → Slyde**.

| Setting       | Description                    | Default  |
| ------------- | ------------------------------ | -------- |
| Default width | Width restored on double-click | `700 px` |
| Minimum width | Narrowest selectable width     | `100 px` |
| Slider step   | Pixels per slider step         | `10 px`  |

Each setting has a reset button that restores its default value.

## Installation

### From a release

1. Download `main.js`, `styles.css`, and `manifest.json` from the [latest release](https://github.com/jasperwoodchuck/slyde/releases/latest).
2. Copy them into `<vault>/.obsidian/plugins/slyde/` (create the folder if needed).
3. Enable **Slyde** under **Settings → Community plugins**.

### Manual build

```bash
bun install
bun run build
```

Then copy `main.js`, `styles.css`, and `manifest.json` into your vault's plugin folder as above.

## License

Licensed under the [Apache License, Version 2.0](LICENSE). You may use, modify, and distribute this plugin under the terms of that license.
