import { resolveEndpoint } from "@framework/execution/endpoints/endpoint-resolver";
import type {
    ApplicationSystem,
    EndpointHierarchyScope
} from "@config/environment/endpoint-registry.types";
import type { EnvironmentName } from "@config/execution/environment.config";
import { activeMqQueueDestinations, type ActiveMqQueueKey } from "./queues.config";

const ACTIVE_MQ_APPLICATION: ApplicationSystem = "ActiveMQPortal";

/** Resolve a configured queue to its ActiveMQ send endpoint for this environment and hierarchy. */
export function resolveActiveMqQueueUrl(
    environment: EnvironmentName,
    hierarchy: EndpointHierarchyScope,
    queue: ActiveMqQueueKey
): string {
    const target = resolveEndpoint({ environment, application: ACTIVE_MQ_APPLICATION, hierarchy });
    if (!target.url) throw new Error("The ActiveMQ base URL is not configured.");

    const destination = activeMqQueueDestinations[queue];
    const url = new URL("send.jsp", target.url.endsWith("/") ? target.url : `${target.url}/`);
    url.searchParams.set("JMSDestination", destination.name);
    url.searchParams.set("JMSDestinationType", destination.type);
    return url.toString();
}
