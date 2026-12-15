import { hierarchyConfig } from "@config/execution/hierarchy.config";

export interface HierarchyChannelScope {
    readonly business?: string;
    readonly brand?: string;
    readonly product?: string;
}

export interface CanonicalHierarchySelection {
    readonly business: string;
    readonly brand: string;
    readonly product: string;
}

export interface DataHierarchyScope extends CanonicalHierarchySelection {
    readonly channels: readonly string[];
    readonly selectedChannels: readonly string[];
}

/** Resolve a partial hierarchy selection into canonical product/channel scopes. */
export function resolveDataHierarchyScopes(
    selection: Readonly<Record<string, string | undefined>>
): readonly DataHierarchyScope[] {
    const channelLevel = hierarchyConfig.levels.find(
        ({ name }) => name.toLowerCase() === "channel"
    );
    if (!channelLevel) throw new Error("The hierarchy configuration must define a channel level.");

    for (const level of hierarchyConfig.levels) {
        if (level.name.toLowerCase() === "channel") continue;
        if (level.required && !selection[level.name]) {
            throw new Error(`Mandatory hierarchy parameter '${level.name}' is missing.`);
        }
    }

    const hierarchyLevels = hierarchyConfig.levels.filter(
        ({ name }) => name.toLowerCase() !== "channel"
    );
    const leaves: { values: Record<string, string>; channels: readonly string[] }[] = [];
    const visit = (node: unknown, depth: number, values: Record<string, string>): void => {
        if (depth === hierarchyLevels.length) {
            if (!Array.isArray(node) || node.some((value) => typeof value !== "string")) {
                throw new Error(
                    "The hierarchy tree depth does not match configured hierarchy levels."
                );
            }
            leaves.push({ values, channels: node as readonly string[] });
            return;
        }
        const level = hierarchyLevels[depth];
        if (typeof node !== "object" || node === null || Array.isArray(node)) {
            throw new Error("The hierarchy tree depth does not match configured hierarchy levels.");
        }
        for (const [value, child] of Object.entries(node)) {
            visit(child, depth + 1, { ...values, [level.name]: value });
        }
    };
    visit(hierarchyConfig.tree, 0, {});

    const matchesValue = (level: string, actual: string, selected: string): boolean => {
        if (actual.toLowerCase() === selected.trim().toLowerCase()) return true;
        const groups = hierarchyConfig.groups[level] ?? {};
        const members = Object.entries(groups).find(
            ([group]) => group.toLowerCase() === selected.trim().toLowerCase()
        )?.[1];
        return members?.some((member) => member.toLowerCase() === actual.toLowerCase()) ?? false;
    };

    const matchingLeaves = leaves.filter(({ values, channels }) => {
        for (const level of hierarchyLevels) {
            const selected = selection[level.name];
            if (selected && !matchesValue(level.name, values[level.name], selected)) return false;
        }
        const selectedChannel = selection[channelLevel.name];
        if (!selectedChannel) return true;
        return channels.some((channel) =>
            matchesValue(channelLevel.name, channel, selectedChannel)
        );
    });
    if (matchingLeaves.length === 0) {
        const selected = hierarchyConfig.levels
            .map(({ name }) => (selection[name] ? `${name}='${selection[name]}'` : undefined))
            .filter(Boolean)
            .join(", ");
        throw new Error(`No configured hierarchy combinations match the selection: ${selected}.`);
    }

    const scopes = new Map<string, DataHierarchyScope>();
    for (const { values, channels } of matchingLeaves) {
        const business = values.business;
        const brand = values.brand;
        const product = values.product;
        if (!business || !brand || !product) {
            throw new Error(
                "Data generation requires Business, Brand and Product hierarchy levels."
            );
        }
        const channelFilter = selection[channelLevel.name];
        const selectedChannels = channelFilter
            ? channels.filter((channel) => matchesValue(channelLevel.name, channel, channelFilter))
            : [...channels];
        const key = `${business}\u0000${brand}\u0000${product}`;
        const existing = scopes.get(key);
        const mergedChannels = [...new Set([...(existing?.channels ?? []), ...channels])];
        const mergedSelectedChannels = [
            ...new Set([...(existing?.selectedChannels ?? []), ...selectedChannels])
        ];
        scopes.set(
            key,
            Object.freeze({
                business,
                brand,
                product,
                channels: Object.freeze(mergedChannels),
                selectedChannels: Object.freeze(mergedSelectedChannels)
            })
        );
    }
    return Object.freeze([...scopes.values()]);
}

/** Return configured hierarchy spellings for a complete product selection. */
export function resolveCanonicalHierarchySelection(
    selection: Required<HierarchyChannelScope>
): CanonicalHierarchySelection | undefined {
    let result: CanonicalHierarchySelection | undefined;
    const visit = (node: typeof hierarchyConfig.tree, path: readonly string[]): void => {
        if (result) return;
        if (Array.isArray(node)) {
            if (
                path.length === 3 &&
                path.every(
                    (value, index) =>
                        value.toLowerCase() ===
                        [selection.business, selection.brand, selection.product][index]
                            .trim()
                            .toLowerCase()
                )
            ) {
                result = Object.freeze({
                    business: path[0],
                    brand: path[1],
                    product: path[2]
                });
            }
            return;
        }
        for (const [name, child] of Object.entries(node)) visit(child, [...path, name]);
    };
    visit(hierarchyConfig.tree, []);
    return result;
}

/** Resolve the configured channels covered by a partial hierarchy selection. */
export function getConfiguredChannelsForScope(scope: HierarchyChannelScope): readonly string[] {
    const matches = (actual: string | undefined, selected: string | undefined) =>
        selected === undefined || actual?.toLowerCase() === selected.trim().toLowerCase();
    const channels = new Set<string>();

    const visit = (node: typeof hierarchyConfig.tree, path: readonly string[]): void => {
        if (Array.isArray(node)) {
            if (
                matches(path[0], scope.business) &&
                matches(path[1], scope.brand) &&
                matches(path[2], scope.product)
            ) {
                node.forEach((channel) => channels.add(channel));
            }
            return;
        }
        for (const [name, child] of Object.entries(node)) {
            visit(child, [...path, name]);
        }
    };

    visit(hierarchyConfig.tree, []);
    return Object.freeze([...channels]);
}
