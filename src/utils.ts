/**
 * RDAP Utility Functions
 */

import type { RdapQueryType, RdapBootstrapType } from "./types";
import { isValidIP, isIPv4, isIPv6 } from "./ip";
import { isValidDomain } from "./tld";

/**
 * Convert domain name to ASCII format (Punycode)
 */
export function convertToAscii(domain: string): string {
  try {
    return new URL(`http://${domain}`).hostname;
  } catch {
    return domain;
  }
}

/**
 * Convert bootstrap type to query type
 */
export function bootstrapTypeToQueryType(
  type: RdapBootstrapType,
  queryType?: RdapQueryType,
): RdapQueryType {
  // If query type is explicitly specified, use it
  if (queryType) {
    return queryType;
  }

  switch (type) {
    case "asn":
      return "autnum";
    case "dns":
      return "domain";
    case "ipv4":
    case "ipv6":
      return "ip";
    case "object-tags":
      return "entity";
    default:
      throw new Error(`Invalid bootstrap type: ${String(type)}`);
  }
}

/**
 * Check if a string is a valid ASN
 */
export function isAsn(value: string): boolean {
  return /^AS\d+$/i.test(value) || /^\d+$/.test(value);
}

/**
 * Format ASN number
 */
export function formatAsn(value: string): string {
  if (/^AS\d+$/i.test(value)) {
    return value.slice(2);
  }
  return value;
}

/**
 * Check if a string is a valid, registrable domain name.
 * Backed by whoisserver-world's TLD database.
 */
export function isDomain(value: string): boolean {
  return isValidDomain(value);
}

/**
 * Get query type from query string
 */
export function getQueryType(query: string): RdapQueryType {
  if (isAsn(query)) {
    return "autnum";
  }
  if (isValidIP(query)) {
    return "ip";
  }
  if (isDomain(query)) {
    return "domain";
  }
  return "entity";
}

/**
 * Get bootstrap type from query string
 */
export function getBootstrapType(query: string): RdapBootstrapType {
  if (isAsn(query)) {
    return "asn";
  }
  if (isIPv4(query)) {
    return "ipv4";
  }
  if (isIPv6(query)) {
    return "ipv6";
  }
  if (isDomain(query)) {
    return "dns";
  }
  return "object-tags";
}
