import type { HierarchyConfiguration } from "./execution.types";

const directChannels = Object.freeze(["DJ"]);
export const priceComparisonChannels = Object.freeze(["CTM", "CNF", "GoCo", "MSM"]);
const allChannels = Object.freeze([...directChannels, ...priceComparisonChannels]);

/** Ordered hierarchy levels, also used to derive evidence field identifiers. */
export const hierarchyLevels = Object.freeze([
    Object.freeze({
        name: "business",
        required: true,
        runIdentity: "include",
        runIdentityPlaceholder: "AllBusinesses"
    }),
    Object.freeze({
        name: "brand",
        required: false,
        runIdentity: "include",
        runIdentityPlaceholder: "AllBrands"
    }),
    Object.freeze({
        name: "product",
        required: false,
        runIdentity: "include",
        runIdentityPlaceholder: "AllProducts"
    }),
    Object.freeze({
        name: "channel",
        required: false,
        runIdentity: "include",
        runIdentityPlaceholder: "AllChannels"
    })
]);

/** Consumer-owned ordered levels and nested canonical hierarchy values. */
export const hierarchyConfig: HierarchyConfiguration = Object.freeze({
    levels: hierarchyLevels,
    tree: Object.freeze({
        Allianz: Object.freeze({
            AZO: Object.freeze({ Motor: allChannels, Home: allChannels }),
            BRI: Object.freeze({ Motor: allChannels })
        }),
        Partnership: Object.freeze({
            AUDI: Object.freeze({ Motor: directChannels }),
            CUPRA: Object.freeze({ Motor: directChannels }),
            SEAT: Object.freeze({ Motor: directChannels }),
            SKODA: Object.freeze({ Motor: directChannels }),
            VW: Object.freeze({ Motor: directChannels })
        })
    }),
    groups: Object.freeze({
        channel: Object.freeze({ PCW: priceComparisonChannels })
    })
});
