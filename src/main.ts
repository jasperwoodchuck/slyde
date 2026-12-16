import { MarkdownView, Plugin, setTooltip } from "obsidian";

import {
    EDITOR_SCROLLER_SELECTOR,
    FULL_WIDTH_LABEL,
    FULL_WIDTH_VALUE,
    LINE_WIDTH_CSS_VAR,
    STATUS_BAR_CLASS,
} from "./constants";

import { DEFAULT_SETTINGS, LineWidthSettingTab, type WidthSettings } from "./settings";

export default class LineWidthSlider extends Plugin {
    override settings: WidthSettings = { ...DEFAULT_SETTINGS };

    private slider!: HTMLInputElement;
    private label!: HTMLSpanElement;
    private statusBarItem!: HTMLElement;
    private lastMax: number | null = null;
    private lastReadableLineLength: boolean | null = null;

    override async onload(): Promise<void> {
        const data: unknown = await this.loadData();

        if (data && typeof data === "object" && !Array.isArray(data)) {
            const saved = data as Record<string, unknown>;

            this.settings = {
                lineWidth:
                    typeof saved.lineWidth === "number"
                        ? saved.lineWidth
                        : DEFAULT_SETTINGS.lineWidth,

                defaultWidth:
                    typeof saved.defaultWidth === "number"
                        ? saved.defaultWidth
                        : DEFAULT_SETTINGS.defaultWidth,

                minWidth:
                    typeof saved.minWidth === "number" ? saved.minWidth : DEFAULT_SETTINGS.minWidth,

                step: typeof saved.step === "number" ? saved.step : DEFAULT_SETTINGS.step,
            };
        } else {
            this.settings = { ...DEFAULT_SETTINGS };
        }

        this.addSettingTab(new LineWidthSettingTab(this.app, this));

        const item = this.addStatusBarItem();
        item.addClass(STATUS_BAR_CLASS);

        this.statusBarItem = item;
        this.label = item.createSpan();

        this.label.addClass("clickable");
        this.label.addClass("line-width-label");

        setTooltip(this.label, "Click to reset to default width", {
            placement: "top",
        });

        this.label.addEventListener("click", () => {
            if (!this.isReadableLineLengthEnabled()) return;

            this.settings.lineWidth = this.settings.defaultWidth;
            this.refresh();
            void this.saveSettings();
        });

        this.slider = item.createEl("input", {
            type: "range",
            attr: {
                min: String(this.settings.minWidth),
                step: String(this.settings.step),
            },
        });

        this.slider.addEventListener("input", () => {
            if (!this.isReadableLineLengthEnabled()) return;

            this.settings.lineWidth = Number(this.slider.value);
            this.refresh();
        });

        this.slider.addEventListener("change", () => {
            void this.saveSettings();
        });

        const update = () => this.refresh();

        this.refresh();

        this.app.workspace.onLayoutReady(update);

        this.registerEvent(this.app.workspace.on("active-leaf-change", update));
        this.registerEvent(this.app.workspace.on("file-open", update));
        this.registerEvent(this.app.workspace.on("layout-change", update));
        this.registerEvent(this.app.workspace.on("resize", update));
        this.registerEvent(this.app.workspace.on("window-open", update));

        this.registerInterval(
            window.setInterval(() => {
                const enabled = this.isReadableLineLengthEnabled();

                if (enabled !== this.lastReadableLineLength) {
                    this.refresh();
                }
            }, 250),
        );
    }

    override onunload(): void {
        this.forEachBody((body) => {
            body.style.removeProperty(LINE_WIDTH_CSS_VAR);
        });
    }

    async saveSettings(): Promise<void> {
        await this.saveData(this.settings);
    }

    private isReadableLineLengthEnabled(): boolean {
        const vault = this.app.vault as typeof this.app.vault & {
            getConfig: (key: string) => unknown;
        };

        return vault.getConfig("readableLineLength") === true;
    }

    private getMaxWidth(): number {
        const view = this.app.workspace.getActiveViewOfType(MarkdownView);

        let el: HTMLElement | null = null;

        if (view) {
            el =
                view.getMode() === "preview"
                    ? view.contentEl.find(".markdown-preview-view")
                    : view.contentEl.find(EDITOR_SCROLLER_SELECTOR);

            el ??= view.contentEl;
        }

        if (el && el.clientWidth > 0) {
            const style = el.ownerDocument.defaultView?.getComputedStyle(el);

            const padding =
                (parseFloat(style?.paddingLeft ?? "0") || 0) +
                (parseFloat(style?.paddingRight ?? "0") || 0);

            this.lastMax = Math.max(this.settings.minWidth, Math.floor(el.clientWidth - padding));
        }

        return Math.max(
            this.settings.minWidth,
            this.lastMax ?? this.app.workspace.containerEl.clientWidth,
        );
    }

    refresh(): void {
        if (!this.slider || !this.label) return;

        const enabled = this.isReadableLineLengthEnabled();

        this.lastReadableLineLength = enabled;
        this.slider.disabled = !enabled;

        setTooltip(
            this.statusBarItem,
            enabled ? "" : "Enable Readable line length in Editor settings to adjust width.",
            { placement: "top" },
        );

        const max = this.getMaxWidth();
        const min = Math.min(this.settings.minWidth, max);

        this.slider.min = String(min);
        this.slider.max = String(max);
        this.slider.step = String(this.settings.step);

        const shown = Math.min(Math.max(this.settings.lineWidth, min), max);

        this.slider.value = String(shown);

        const atMax = shown >= max;

        this.label.setText(atMax ? FULL_WIDTH_LABEL : `${shown}px`);

        this.label.toggleClass("is-disabled", !enabled);

        this.applyWidth(atMax ? FULL_WIDTH_VALUE : `${shown}px`);
    }

    private applyWidth(value: string): void {
        this.forEachBody((body) => {
            body.style.setProperty(LINE_WIDTH_CSS_VAR, value);
        });
    }

    private forEachBody(fn: (body: HTMLElement) => void): void {
        const bodies = new Set<HTMLElement>([this.app.workspace.containerEl.ownerDocument.body]);

        this.app.workspace.iterateAllLeaves((leaf) => {
            bodies.add(leaf.view.containerEl.doc.body);
        });

        bodies.forEach(fn);
    }
}
