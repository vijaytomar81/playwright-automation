import { DATA_MODES, dataConfig } from "@config/execution/data.config";
import { hierarchyConfig } from "@config/execution/hierarchy.config";
import type { DataMode, DataModeConfiguration } from "@config/execution/data.config";
import type { DataHierarchyScope } from "./hierarchy-channels";

export type ChannelModes = Readonly<Record<DataMode, readonly string[]>>;

/** Resolve the effective mode per selected channel, including form-based fallback. */
export function resolveChannelModes(
    scope: DataHierarchyScope,
    requestedMode: DataMode,
    configuration: DataModeConfiguration = dataConfig
): ChannelModes {
    const toolChannels = resolveToolChannels(configuration.toolBasedChannelGroups);
    const channels = scope.selectedChannels;
    const formBasedData: string[] = [];
    const toolBasedData: string[] = [];

    for (const channel of channels) {
        const key = normalize(channel);
        if (requestedMode === DATA_MODES.formBasedData) {
            formBasedData.push(channel);
            continue;
        }

        if (toolChannels.has(key)) toolBasedData.push(channel);
        else formBasedData.push(channel);
    }

    return Object.freeze({
        [DATA_MODES.formBasedData]: Object.freeze(formBasedData),
        [DATA_MODES.toolBasedData]: Object.freeze(toolBasedData)
    });
}

function resolveToolChannels(groupNames: readonly string[]): ReadonlySet<string> {
    const channelGroups = hierarchyConfig.groups.channel ?? {};
    const channels = groupNames.flatMap((groupName) => {
        const group = Object.entries(channelGroups).find(
            ([name]) => normalize(name) === normalize(groupName)
        );
        if (!group) {
            throw new Error(
                `Data mode configuration references unknown hierarchy channel group '${groupName}'.`
            );
        }
        return group[1];
    });
    return new Set(channels.map(normalize));
}

function normalize(value: string): string {
    return value.trim().toLowerCase();
}
