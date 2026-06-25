/**
 * RDAP Types
 * Based on RFC 7483: JSON Responses for the Registration Data Access Protocol (RDAP)
 * @see https://datatracker.ietf.org/doc/html/rfc7483
 */
/**
 * RDAP conformance levels
 */
type RdapConformance = "rdap_level_0" | "icann_rdap_response_profile_0" | "icann_rdap_technical_implementation_guide_0" | "nro_rdap_profile_0" | "cidr0" | "nro_rdap_profile_asn_flat_0" | "arin_originas0" | "rirSearch1" | "ips" | "ipSearchResults" | "autnums" | "autnumSearchResults" | "reverse_search";
/**
 * Common RDAP object fields
 */
interface RdapCommon {
    rdapConformance?: RdapConformance[];
    notices?: RdapNotice[];
    remarks?: RdapRemark[];
    links?: RdapLink[];
    events?: RdapEvent[];
    status?: string[];
    port43?: string;
}
/**
 * RDAP notice or remark
 */
interface RdapNotice {
    title?: string;
    type?: string;
    description: string[];
    links?: RdapLink[];
}
type RdapRemark = RdapNotice;
/**
 * RDAP link
 */
interface RdapLink {
    value: string;
    rel: string;
    href: string;
    hreflang?: string[];
    title?: string;
    media?: string;
    type?: string;
}
/**
 * RDAP event
 */
interface RdapEvent {
    eventAction: string;
    eventActor?: string;
    eventDate: string;
    links?: RdapLink[];
}
/**
 * RDAP public ID
 */
interface RdapPublicId {
    type: string;
    identifier: string;
}
/**
 * RDAP entity (organization or individual)
 */
type VCardPropertyType = "fn" | "n" | "nickname" | "photo" | "bday" | "anniversary" | "gender" | "adr" | "tel" | "email" | "impp" | "lang" | "tz" | "geo" | "title" | "role" | "logo" | "org" | "member" | "related" | "categories" | "note" | "prodid" | "rev" | "sound" | "uid" | "clientpidmap" | "url" | "version" | "key" | "fburl" | "caladruri" | "caluri";
type VCardProperty = [
    VCardPropertyType,
    Record<string, string>,
    string,
    string
];
type VCardArray = ["vcard", VCardProperty[]];
interface RdapEntity extends RdapCommon {
    objectClassName: "entity";
    handle: string;
    vcardArray?: VCardArray;
    roles?: string[];
    publicIds?: RdapPublicId[];
    entities?: RdapEntity[];
}
/**
 * RDAP nameserver
 */
interface RdapNameserver extends RdapCommon {
    objectClassName: "nameserver";
    handle?: string;
    ldhName: string;
    unicodeName?: string;
    ipAddresses?: {
        v4?: string[];
        v6?: string[];
    };
    entities?: RdapEntity[];
}
/**
 * RDAP domain
 */
interface RdapDomain extends RdapCommon {
    objectClassName: "domain";
    handle?: string;
    ldhName: string;
    unicodeName?: string;
    variants?: Array<{
        relation: string[];
        idnTable: string;
        variantNames: Array<{
            ldhName: string;
            unicodeName?: string;
        }>;
    }>;
    nameservers?: RdapNameserver[];
    secureDNS?: {
        zoneSigned: boolean;
        delegationSigned: boolean;
        maxSigLife?: number;
        dsData?: Array<{
            keyTag: number;
            algorithm: number;
            digest: string;
            digestType: number;
            events?: RdapEvent[];
            links?: RdapLink[];
        }>;
        keyData?: Array<{
            flags: number;
            protocol: number;
            publicKey: string;
            algorithm: number;
            events?: RdapEvent[];
            links?: RdapLink[];
        }>;
    };
    entities?: RdapEntity[];
}
/**
 * RDAP IP network
 */
interface RdapIpNetwork extends RdapCommon {
    objectClassName: "ip network";
    handle: string;
    startAddress: string;
    endAddress: string;
    ipVersion: string;
    name?: string;
    type?: string;
    country?: string;
    parentHandle?: string;
    entities?: RdapEntity[];
}
/**
 * RDAP autonomous system
 */
interface RdapAutnum extends RdapCommon {
    objectClassName: "autnum";
    handle: string;
    startAutnum: number;
    endAutnum: number;
    name?: string;
    type?: string;
    entities?: RdapEntity[];
}
/**
 * RDAP help response
 */
interface RdapHelp extends RdapCommon {
    objectClassName: "help";
    reverse_search_properties?: Array<{
        searchableResourceType: string;
        relatedResourceType: string;
        property: string;
    }>;
}
/**
 * RDAP error
 */
interface RdapErrorResponse extends RdapCommon {
    objectClassName: "error";
    errorCode: number;
    title: string;
    description: string[];
}
/**
 * RDAP response types
 */
type RdapResponse = RdapDomain | RdapNameserver | RdapEntity | RdapIpNetwork | RdapAutnum | RdapHelp;
/**
 * RDAP query types
 */
type RdapQueryType = "domain" | "nameserver" | "entity" | "ip" | "autnum" | "help";
/**
 * RDAP bootstrap service types
 */
type RdapBootstrapType = "asn" | "dns" | "ipv4" | "ipv6" | "object-tags";
/**
 * RDAP bootstrap metadata
 */
interface RdapBootstrapMetadata {
    description: string;
    publication: string;
    services: string[][][];
    version: string;
}
/**
 * RDAP client options
 */
interface RdapOptions {
    /**
     * Base URL for RDAP service
     * If not provided, will use bootstrap service
     */
    baseUrl?: string;
    /**
     * Query type
     * If not provided, will auto-detect based on query format
     */
    type?: RdapQueryType;
    /**
     * Fetch options
     */
    fetchOptions?: RequestInit;
}

export type { RdapBootstrapType as R, VCardArray as V, RdapQueryType as a, RdapBootstrapMetadata as b, RdapOptions as c, RdapAutnum as d, RdapDomain as e, RdapEntity as f, RdapHelp as g, RdapIpNetwork as h, RdapNameserver as i, RdapResponse as j, RdapCommon as k, RdapConformance as l, RdapErrorResponse as m, RdapEvent as n, RdapLink as o, RdapNotice as p, RdapPublicId as q, RdapRemark as r, VCardProperty as s, VCardPropertyType as t };
