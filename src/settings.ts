import { type App, PluginSettingTab, Setting } from "obsidian";
import type LineWidthSlider from "./main";

export interface WidthSettings {
    lineWidth: number;
    defaultWidth: number;
    minWidth: number;
    step: number;
}

export const DEFAULT_SETTINGS: WidthSettings = {
    lineWidth: 700,
    defaultWidth: 700,
    minWidth: 100,
    step: 10,
};

export const SETTING_LIMITS = {
    defaultWidth: { min: 100, max: 2000, step: 10 },
    minWidth: { min: 1, max: 1000, step: 1 },
    step: { min: 1, max: 100, step: 1 },
};

export class LineWidthSettingTab extends PluginSettingTab {
    constructor(
        app: App,
        private readonly plugin: LineWidthSlider,
    ) {
        super(app, plugin);
    }

    override display(): void {
        const { containerEl } = this;
        containerEl.empty();

        new Setting(containerEl)
            .setName("Default width")
            .setDesc("Width the status bar slider resets to when you double-click it.")
            .addSlider((slider) => {
                const { min, max, step } = SETTING_LIMITS.defaultWidth;

                slider
                    .setLimits(min, max, step)
                    .setValue(this.plugin.settings.defaultWidth)
                    .setDynamicTooltip()
                    .onChange(async (value) => {
                        this.plugin.settings.defaultWidth = value;
                        await this.plugin.saveSettings();
                    });
            })
            .addExtraButton((btn) =>
                btn
                    .setIcon("reset")
                    .setTooltip("Reset to default")
                    .onClick(async () => {
                        this.plugin.settings.defaultWidth = DEFAULT_SETTINGS.defaultWidth;

                        await this.plugin.saveSettings();
                        this.display();
                    }),
            );

        new Setting(containerEl)
            .setName("Minimum width")
            .setDesc("Narrowest width the status bar slider can select.")
            .addSlider((slider) => {
                const { min, max, step } = SETTING_LIMITS.minWidth;

                slider
                    .setLimits(min, max, step)
                    .setValue(this.plugin.settings.minWidth)
                    .setDynamicTooltip()
                    .onChange(async (value) => {
                        this.plugin.settings.minWidth = value;
                        this.plugin.refresh();
                        await this.plugin.saveSettings();
                    });
            })
            .addExtraButton((btn) =>
                btn
                    .setIcon("reset")
                    .setTooltip("Reset to default")
                    .onClick(async () => {
                        this.plugin.settings.minWidth = DEFAULT_SETTINGS.minWidth;

                        this.plugin.refresh();
                        await this.plugin.saveSettings();
                        this.display();
                    }),
            );

        new Setting(containerEl)
            .setName("Slider step")
            .setDesc("Number of pixels the slider moves per step.")
            .addSlider((slider) => {
                const { min, max, step } = SETTING_LIMITS.step;

                slider
                    .setLimits(min, max, step)
                    .setValue(this.plugin.settings.step)
                    .setDynamicTooltip()
                    .onChange(async (value) => {
                        this.plugin.settings.step = value;
                        this.plugin.refresh();
                        await this.plugin.saveSettings();
                    });
            })
            .addExtraButton((btn) =>
                btn
                    .setIcon("reset")
                    .setTooltip("Reset to default")
                    .onClick(async () => {
                        this.plugin.settings.step = DEFAULT_SETTINGS.step;

                        this.plugin.refresh();
                        await this.plugin.saveSettings();
                        this.display();
                    }),
            );
    }
}
