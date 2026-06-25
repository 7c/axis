import { R as RdapBootstrapType, a as RdapQueryType, b as RdapBootstrapMetadata, c as RdapOptions, d as RdapAutnum, e as RdapDomain, f as RdapEntity, g as RdapHelp, h as RdapIpNetwork, i as RdapNameserver, j as RdapResponse } from './shared/rdap.B98Zm0ib.mjs';
export { k as RdapCommon, l as RdapConformance, m as RdapErrorResponse, n as RdapEvent, o as RdapLink, p as RdapNotice, q as RdapPublicId, r as RdapRemark, V as VCardArray, s as VCardProperty, t as VCardPropertyType } from './shared/rdap.B98Zm0ib.mjs';

/**
 * RDAP Utility Functions
 */

/**
 * Convert domain name to ASCII format (Punycode)
 */
declare function convertToAscii(domain: string): string;
/**
 * Convert bootstrap type to query type
 */
declare function bootstrapTypeToQueryType(type: RdapBootstrapType, queryType?: RdapQueryType): RdapQueryType;
/**
 * Check if a string is a valid ASN
 */
declare function isAsn(value: string): boolean;
/**
 * Format ASN number
 */
declare function formatAsn(value: string): string;
/**
 * Check if a string is a valid, registrable domain name.
 * Backed by whoisserver-world's TLD database.
 */
declare function isDomain(value: string): boolean;
/**
 * Get query type from query string
 */
declare function getQueryType(query: string): RdapQueryType;
/**
 * Get bootstrap type from query string
 */
declare function getBootstrapType(query: string): RdapBootstrapType;

/**
 * RDAP (Registration Data Access Protocol) Client
 * A modern implementation of RDAP client following ICANN standards
 * @see https://www.icann.org/rdap
 */

/**
 * Get bootstrap metadata from IANA
 */
declare function getBootstrapMetadata(type: RdapBootstrapType, fetch?: boolean): Promise<RdapBootstrapMetadata>;
/**
 * Find RDAP server for a query
 */
declare function findBootstrapServer(type: RdapBootstrapType, query: string): Promise<string>;
/**
 * Get server URL for a query
 */
declare function getServerUrl(query: string, type?: RdapQueryType, options?: RdapOptions): Promise<string>;
/**
 * Query RDAP data
 */
declare function queryRDAP<T = RdapResponse>(query: string, options?: RdapOptions): Promise<T>;
/**
 * Convenience functions for specific query types
 */
declare function queryDomain<T = RdapDomain>(domain: string, options?: RdapOptions): Promise<T>;
declare function queryNameserver<T = RdapNameserver>(nameserver: string, options?: RdapOptions): Promise<T>;
declare function queryEntity<T = RdapEntity>(handle: string, options?: RdapOptions): Promise<T>;
declare function queryIP<T = RdapIpNetwork>(ip: string, options?: RdapOptions): Promise<T>;
declare function queryASN<T = RdapAutnum>(asn: string, options?: RdapOptions): Promise<T>;
declare function queryHelp<T = RdapHelp>(options?: RdapOptions): Promise<T>;

export { RdapAutnum, RdapBootstrapMetadata, RdapBootstrapType, RdapDomain, RdapEntity, RdapHelp, RdapIpNetwork, RdapNameserver, RdapOptions, RdapQueryType, RdapResponse, bootstrapTypeToQueryType, convertToAscii, findBootstrapServer, formatAsn, getBootstrapMetadata, getBootstrapType, getQueryType, getServerUrl, isAsn, isDomain, queryASN, queryDomain, queryEntity, queryHelp, queryIP, queryNameserver, queryRDAP };
