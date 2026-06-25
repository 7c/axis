import { EventHandlerWithFetch, EventHandlerRequest } from 'h3';
import { a as RdapQueryType, j as RdapResponse } from './shared/rdap.B98Zm0ib.cjs';

/**
 * RDAP Server
 * Simple RDAP server implementation using h3
 * @see https://www.icann.org/rdap
 */

type RdapServerRequest = {
    request: globalThis.Request;
    query: string;
    type: RdapQueryType;
    path: string;
};
interface RdapServerOptions {
    /**
     * Authorization function for requests
     */
    authorize?: (request: RdapServerRequest) => void | Promise<void>;
    /**
     * Path resolver function
     */
    resolvePath?: (event: any) => string;
    /**
     * Custom data provider for RDAP responses
     * If provided, will handle all requests locally
     */
    dataProvider?: (query: string, type: RdapQueryType) => Promise<any>;
    /**
     * Base URL for RDAP queries (passed to queryRDAP)
     */
    baseUrl?: string;
    /**
     * Custom fetch options for queries
     */
    fetchOptions?: RequestInit;
}
type FetchHandler = (req: globalThis.Request) => globalThis.Response | Promise<globalThis.Response>;
/**
 * This function creates a fetch handler for your custom RDAP server.
 *
 * The RDAP server will handle GET and HEAD requests according to RFC 7482.
 * - HEAD: Return metadata about RDAP resources
 * - GET: Return RDAP data for domains, IPs, ASNs, nameservers, and entities
 * - /help: Return server capabilities and conformance information
 *
 * The server supports all RDAP query types:
 * - domain: Domain information (/domain/example.com)
 * - nameserver: Nameserver information (/nameserver/ns1.example.com)
 * - ip: IP network information (/ip/8.8.8.8)
 * - autnum: Autonomous system information (/autnum/15169)
 * - entity: Entity information (/entity/ABC123-EXAMPLE)
 * - help: Server help information (/help)
 *
 * @param options RDAP server configuration options
 * @returns A fetch handler that can be used with h3 or other web frameworks
 */
declare function createRdapHandler(opts?: RdapServerOptions): EventHandlerWithFetch<EventHandlerRequest, Promise<RdapResponse | string>>;
/**
 * Create RDAP server with convenience wrapper
 */
declare function createRdapServer(opts?: RdapServerOptions): {
    handler: EventHandlerWithFetch<EventHandlerRequest, Promise<RdapResponse | string>>;
    serve: (port?: number, hostname?: string) => void;
};

export { createRdapHandler, createRdapServer };
export type { FetchHandler, RdapServerOptions, RdapServerRequest };
