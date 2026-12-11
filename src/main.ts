import { Plugin } from "obsidian";

export default class PluginTemplate extends Plugin {
    override async onload() {
        console.log("Plugin Loaded");
    }

    override onunload() {}
}
