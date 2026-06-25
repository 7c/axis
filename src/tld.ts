/**
 * TLD parsing and DNS RDAP-server discovery, backed by `whoisserver-world`.
 *
 * This replaces the static IANA DNS bootstrap file: TLDs are parsed and the
 * authoritative RDAP server for a domain is resolved from whoisserver-world's
 * bundled per-TLD data instead of a checked-in `dns.json`.
 */

import { Domainname, parseDomain, tldDetails } from "whoisserver-world";

/**
 * Check whether a string is a valid, registrable domain name.
 */
export function isValidDomain(value: string): boolean {
  return Domainname.isValid(value);
}

/**
 * Extract the TLD from a hostname (e.g. "ns1.example.co.uk" -> "uk").
 * Returns null when the input cannot be parsed.
 */
export function parseTld(value: string): string | null {
  return parseDomain(value.toLowerCase())?.tld ?? null;
}

/**
 * Resolve the RDAP base URL for a domain query's TLD.
 *
 * whoisserver-world stores RDAP endpoints with a trailing `/domain/` segment
 * (e.g. "https://rdap.verisign.com/com/v1/domain/"). We strip that so callers
 * can append the appropriate endpoint ("domain" or "nameserver") themselves.
 *
 * @throws if the TLD is unknown or has no RDAP server.
 */
export function resolveDomainRdapBase(query: string): string {
  const tld = parseTld(query) ?? query.split(".").pop() ?? "";
  const details = tldDetails(tld);

  if (!details || !details.rdapServers?.length) {
    throw new Error(`No RDAP server found for TLD: ${tld}`);
  }

  return details.rdapServers[0].replace(/\/domain\/?$/i, "/");
}
