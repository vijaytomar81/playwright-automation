import type { HierarchyConfiguration } from "./execution.types";

/**
 * Authoritative channel collections.
 *
 * PCW is a channel group selector, not an actual channel.
 */
const directChannels = Object.freeze(["DJ"]);

const pcwChannels = Object.freeze(["CTM", "CNF", "GoCo", "MSM"]);

const allChannels = Object.freeze([...directChannels, ...pcwChannels]);

/**
 * Centralized supported business hierarchy and channel groups.
 *
 * Supported combinations define valid execution scope.
 * They do not imply that executable tests exist for every
 * configured combination.
 */
export const hierarchyConfig: HierarchyConfiguration = Object.freeze({
    businesses: Object.freeze({
        Allianz: Object.freeze({
            AZO: Object.freeze({
                Motor: allChannels,
                Home: allChannels
            }),
            BRI: Object.freeze({
                Motor: allChannels
            })
        }),
        Partnership: Object.freeze({
            AUDI: Object.freeze({
                Motor: directChannels
            }),
            CUPRA: Object.freeze({
                Motor: directChannels
            }),
            SEAT: Object.freeze({
                Motor: directChannels
            }),
            SKODA: Object.freeze({
                Motor: directChannels
            }),
            VW: Object.freeze({
                Motor: directChannels
            })
        })
    }),
    channelGroups: Object.freeze({
        PCW: pcwChannels
    })
});
