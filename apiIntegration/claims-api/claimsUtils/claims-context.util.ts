import type { ClaimsEnvironment } from "../core/claims.types";

export function withClaimsProduct(context: ClaimsEnvironment, product?: string): ClaimsEnvironment {
    return product ? { ...context, hierarchy: { ...context.hierarchy, product } } : context;
}
