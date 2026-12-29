import type { EndpointMapping } from "../endpoint-registry.types";

export const backdatingToolEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: { business: "Allianz", brand: "AZO" },
        target: { url: "https://lv-backdating-tool.alnz.co.uk" }
    },
    {
        scope: { business: "Allianz", brand: "BRI" },
        target: { url: "https://bn-backdating-tool.alnz.co.uk" }
    },
    {
        scope: { business: "Partnership" },
        target: { url: "https://host.docker.internal:4985/" }
    }
] satisfies readonly EndpointMapping[]);
