import type { ProductSchema } from "../types/dataLayer.types";
import { homeSchema } from "./home/schema";
import { motorSchema } from "./motor/schema";

/** Product schema registry keyed by the canonical Product hierarchy value. */
export const productSchemas: Readonly<Record<string, ProductSchema>> = Object.freeze({
    Home: homeSchema,
    Motor: motorSchema
});
