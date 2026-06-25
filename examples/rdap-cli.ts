/**
 * rdap-cli — tiny command-line RDAP lookup tool
 *
 * Run it via the npm script (passes args after `--`):
 *
 *   npm run example:cli -- <query> [query2 ...]
 *   npm run example:cli -- example.com
 *   npm run example:cli -- 8.8.8.8
 *   npm run example:cli -- AS15169
 *   npm run example:cli -- --json cloudflare.com
 *   npm run example:cli -- --raw 1.1.1.1
 *
 * Or directly with tsx: `npx tsx examples/rdap-cli.ts <query>`.
 *
 * Auto-detects whether each argument is a domain, IP (v4/v6), ASN,
 * nameserver or entity handle, discovers the right RDAP server through
 * the IANA bootstrap registry, queries it and prints a readable summary.
 */

import {
  queryRDAP,
  getQueryType,
  getBootstrapType,
  getServerUrl,
  formatAsn,
  type RdapResponse,
  type RdapEntity,
  type RdapDomain,
  type RdapIpNetwork,
  type RdapAutnum,
  type RdapNameserver,
  type RdapEvent,
  type VCardProperty,
} from "../src/index";

// ---------------------------------------------------------------------------
// Tiny ANSI helpers (no deps)
// ---------------------------------------------------------------------------
const c = {
  bold: (s: string) => `\x1b[1m${s}\x1b[0m`,
  dim: (s: string) => `\x1b[2m${s}\x1b[0m`,
  cyan: (s: string) => `\x1b[36m${s}\x1b[0m`,
  green: (s: string) => `\x1b[32m${s}\x1b[0m`,
  yellow: (s: string) => `\x1b[33m${s}\x1b[0m`,
  red: (s: string) => `\x1b[31m${s}\x1b[0m`,
};

const row = (label: string, value?: string | number | boolean) => {
  if (value === undefined || value === "" || value === null) return;
  console.log(`  ${c.dim(label.padEnd(14))} ${value}`);
};

const heading = (s: string) => console.log(`\n${c.bold(c.cyan(s))}`);

// ---------------------------------------------------------------------------
// vCard helpers — RDAP entities carry contact info in a jCard array
// ---------------------------------------------------------------------------
function vcardField(entity: RdapEntity, field: string): string | undefined {
  const props = entity.vcardArray?.[1] as VCardProperty[] | undefined;
  const prop = props?.find((p) => p[0] === field);
  if (!prop) return undefined;
  // The value slot is typed as a string, but jCard allows structured
  // (array) values too — e.g. the "adr" field. Handle both.
  const val = prop[3] as unknown;
  if (Array.isArray(val)) return (val as string[]).filter(Boolean).join(", ");
  return typeof val === "string" ? val : undefined;
}

function describeEntity(entity: RdapEntity, indent = "  "): void {
  const name =
    vcardField(entity, "fn") ??
    vcardField(entity, "org") ??
    entity.handle ??
    "(unnamed)";
  const roles = entity.roles?.length ? ` (${entity.roles.join(", ")})` : "";
  console.log(`${indent}• ${c.bold(name)}${c.dim(roles)}`);

  const email = vcardField(entity, "email");
  const tel = vcardField(entity, "tel");
  const adr = vcardField(entity, "adr");
  if (entity.handle && entity.handle !== name)
    console.log(`${indent}  ${c.dim("handle:")} ${entity.handle}`);
  if (email) console.log(`${indent}  ${c.dim("email: ")} ${email}`);
  if (tel) console.log(`${indent}  ${c.dim("tel:   ")} ${tel}`);
  if (adr) console.log(`${indent}  ${c.dim("addr:  ")} ${adr}`);

  // Nested entities (e.g. abuse contacts under a registrar)
  for (const child of entity.entities ?? []) describeEntity(child, indent + "  ");
}

function printEvents(events?: RdapEvent[]): void {
  if (!events?.length) return;
  heading("Events");
  for (const e of events) row(e.eventAction, e.eventDate);
}

// ---------------------------------------------------------------------------
// Per-type pretty printers
// ---------------------------------------------------------------------------
function printDomain(d: RdapDomain): void {
  heading(`Domain: ${d.ldhName ?? d.handle}`);
  row("Handle", d.handle);
  if (d.unicodeName && d.unicodeName !== d.ldhName) row("Unicode", d.unicodeName);
  if (d.status?.length) row("Status", d.status.join(", "));

  if (d.nameservers?.length) {
    heading("Nameservers");
    for (const ns of d.nameservers) console.log(`  • ${ns.ldhName}`);
  }

  if (d.secureDNS) {
    heading("DNSSEC");
    if (d.secureDNS.zoneSigned !== undefined)
      row("Zone signed", String(d.secureDNS.zoneSigned));
    row("Delegation", String(d.secureDNS.delegationSigned));
    row("DS records", d.secureDNS.dsData?.length ?? 0);
  }

  if (d.entities?.length) {
    heading("Entities");
    for (const e of d.entities) describeEntity(e);
  }
  printEvents(d.events);
}

function printIp(ip: RdapIpNetwork): void {
  heading(`IP Network: ${ip.handle}`);
  row("Name", ip.name);
  row("Range", `${ip.startAddress} – ${ip.endAddress}`);
  row("IP version", ip.ipVersion);
  row("Type", ip.type);
  row("Country", ip.country);
  row("Parent", ip.parentHandle);
  if (ip.status?.length) row("Status", ip.status.join(", "));
  if (ip.entities?.length) {
    heading("Entities");
    for (const e of ip.entities) describeEntity(e);
  }
  printEvents(ip.events);
}

function printAutnum(a: RdapAutnum): void {
  heading(
    `ASN: AS${a.startAutnum}${a.endAutnum !== a.startAutnum ? `–AS${a.endAutnum}` : ""}`,
  );
  row("Handle", a.handle);
  row("Name", a.name);
  row("Type", a.type);
  if (a.status?.length) row("Status", a.status.join(", "));
  if (a.entities?.length) {
    heading("Entities");
    for (const e of a.entities) describeEntity(e);
  }
  printEvents(a.events);
}

function printNameserver(ns: RdapNameserver): void {
  heading(`Nameserver: ${ns.ldhName}`);
  row("Handle", ns.handle);
  row("IPv4", ns.ipAddresses?.v4?.join(", "));
  row("IPv6", ns.ipAddresses?.v6?.join(", "));
  if (ns.status?.length) row("Status", ns.status.join(", "));
}

function printResponse(res: RdapResponse): void {
  switch (res.objectClassName) {
    case "domain":
      return printDomain(res as RdapDomain);
    case "ip network":
      return printIp(res as RdapIpNetwork);
    case "autnum":
      return printAutnum(res as RdapAutnum);
    case "nameserver":
      return printNameserver(res as RdapNameserver);
    case "entity":
      heading(`Entity: ${(res as RdapEntity).handle}`);
      describeEntity(res as RdapEntity);
      break;
    default:
      console.log(JSON.stringify(res, null, 2));
  }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function lookup(
  input: string,
  opts: { json: boolean; raw: boolean },
): Promise<void> {
  const type = getQueryType(input);
  const bootstrap = getBootstrapType(input);

  // ASN registries expect the bare number (e.g. 15169), not "AS15169".
  const query = type === "autnum" ? formatAsn(input) : input;

  console.log(c.dim("─".repeat(60)));
  console.log(
    `${c.bold("Query:")} ${input}  ${c.dim(`[type=${type}, bootstrap=${bootstrap}]`)}`,
  );

  try {
    // Show which RDAP endpoint the IANA bootstrap registry selected
    const url = await getServerUrl(query, type);
    console.log(c.dim(`Server: ${url}`));

    const res = await queryRDAP<RdapResponse>(query, { type });

    if (opts.json || opts.raw) {
      console.log(JSON.stringify(res, null, 2));
      return;
    }
    printResponse(res);
  } catch (err) {
    console.error(c.red(`✗ ${query}: ${(err as Error).message}`));
  }
}

const argv = process.argv.slice(2);
const opts = {
  json: argv.includes("--json"),
  raw: argv.includes("--raw"),
};
const queries = argv.filter((a) => !a.startsWith("--"));

if (queries.length === 0) {
  console.log(c.bold("rdap-cli") + " — command-line RDAP lookup\n");
  console.log("Usage: npm run example:cli -- [--json|--raw] <query> [query ...]\n");
  console.log("Examples:");
  console.log("  npm run example:cli -- example.com");
  console.log("  npm run example:cli -- 8.8.8.8");
  console.log("  npm run example:cli -- 2001:4860:4860::8888");
  console.log("  npm run example:cli -- AS15169");
  console.log("  npm run example:cli -- --json cloudflare.com 1.1.1.1");
  process.exit(0);
}

console.log(c.bold(c.green("🌐 rdap-cli")));
for (const q of queries) {
  await lookup(q, opts);
}
console.log(c.dim("\n" + "─".repeat(60)));
console.log(c.green("✓ done"));
