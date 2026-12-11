import { MarkdownView, Plugin } from "obsidian";

interface WidthSettings {
    lineWidth: number;
}

const DEFAULT_SETTINGS: WidthSettings = {
    lineWidth: 700,
};

const MIN_WIDTH = 400;
const STEP = 10;

export default class LineWidthSlider extends Plugin {
    override settings: WidthSettings = { ...DEFAULT_SETTINGS };

    private slider!: HTMLInputElement;
    private label!: HTMLSpanElement;
    private lastMax: number | null = null;

    override async onload() {
        this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());

        const item = this.addStatusBarItem();
        item.addClass("line-width-slider");

        this.label = item.createSpan();
        this.slider = item.createEl("input", {
            type: "range",
            attr: { min: String(MIN_WIDTH), step: String(STEP) },
        });

        this.slider.addEventListener("input", () => {
            this.settings.lineWidth = Number(this.slider.value);
            this.refresh();
        });
        this.slider.addEventListener("change", () => void this.saveData(this.settings));

        this.slider.addEventListener("dblclick", () => {
            this.settings.lineWidth = DEFAULT_SETTINGS.lineWidth;
            this.refresh();
            void this.saveData(this.settings);
        });

        const update = () => this.refresh();
        this.refresh();
        this.app.workspace.onLayoutReady(update);
        this.registerEvent(this.app.workspace.on("active-leaf-change", update));
        this.registerEvent(this.app.workspace.on("layout-change", update));
        this.registerEvent(this.app.workspace.on("resize", update));
        this.registerEvent(this.app.workspace.on("window-open", update));
    }

    override onunload() {
        this.forEachBody((body) => body.style.removeProperty("--file-line-width"));
    }

    private getMaxWidth(): number {
        const view = this.app.workspace.getActiveViewOfType(MarkdownView);

        const el = view?.contentEl.find(".cm-scroller") ?? view?.contentEl ?? null;

        if (el) {
            const style = activeWindow.getComputedStyle(el);
            const padding =
                (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0);

            this.lastMax = Math.floor(el.clientWidth - padding);
        }

        return this.lastMax ?? activeWindow.innerWidth;
    }

    private refresh() {
        const max = this.getMaxWidth();

        this.slider.min = String(Math.min(MIN_WIDTH, max));
        this.slider.max = String(max);

        const shown = Math.min(this.settings.lineWidth, max);
        this.slider.value = String(shown);

        const atMax = shown >= max;
        this.label.setText(atMax ? "Full" : `${shown}px`);

        this.applyWidth(atMax ? "100%" : `${shown}px`);
    }

    private applyWidth(value: string) {
        this.forEachBody((body) => body.style.setProperty("--file-line-width", value));
    }

    private forEachBody(fn: (body: HTMLElement) => void) {
        const bodies = new Set<HTMLElement>([activeDocument.body]);
        this.app.workspace.iterateAllLeaves((leaf) => {
            bodies.add(leaf.view.containerEl.doc.body);
        });
        bodies.forEach(fn);
    }
}
