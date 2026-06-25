/**
 * Minimal IP address helpers used by the RDAP bootstrap resolver.
 *
 * These were previously imported from the `ipdo` package. They are inlined here
 * so this package has no external IP dependency. Only the functions RDAP needs
 * are kept (validation + CIDR range checks), with correct IPv6 `::` expansion
 * and IPv4 CIDR math (see https://github.com/funish/axis/issues/4).
 */

/**
 * Check if a string is a valid IPv4 address
 */
export function isIPv4(ip: string): boolean {
  const parts = ip.split(".");
  return (
    parts.length === 4 &&
    parts.every((part) => {
      const num = Number.parseInt(part, 10);
      return num >= 0 && num <= 255 && part === num.toString();
    })
  );
}

/**
 * Check if a string is a valid IPv6 address
 */
export function isIPv6(ip: string): boolean {
  // Handle compressed notation
  if (ip.includes("::")) {
    const parts = ip.split(":");

    // Count non-empty parts
    const nonEmptyParts = parts.filter((part) => part !== "");
    if (nonEmptyParts.length > 8) return false;

    // Validate non-empty parts
    return nonEmptyParts.every((part) => /^[0-9A-Fa-f]{1,4}$/.test(part));
  }

  const parts = ip.split(":");
  return (
    parts.length === 8 &&
    parts.every((part) => /^[0-9A-Fa-f]{1,4}$/.test(part))
  );
}

/**
 * Check if a string is a valid IP address (IPv4 or IPv6)
 */
export function isValidIP(ip: string): boolean {
  return isIPv4(ip) || isIPv6(ip);
}

/**
 * Convert an IPv4 address to a 32-bit unsigned number
 */
export function ipv4ToInt(ip: string): number {
  return (
    ip
      .split(".")
      .reduce((int, oct) => (int << 8) + Number.parseInt(oct, 10), 0) >>> 0
  );
}

/**
 * Convert an IPv6 address to a BigInt
 */
export function ipv6ToBigInt(ip: string): bigint {
  let groups: string[];

  // Handle compressed IPv6 addresses with ::
  if (ip.includes("::")) {
    const [headStr, tailStr = ""] = ip.split("::");
    const head = headStr ? headStr.split(":") : [];
    const tail = tailStr ? tailStr.split(":") : [];

    // Insert enough zero groups to total 8 groups
    const missing = 8 - head.length - tail.length;
    groups = [...head, ...Array(Math.max(missing, 0)).fill("0"), ...tail];
  } else {
    groups = ip.split(":");
  }

  return groups.reduce((int, hex) => {
    return (int << 16n) + BigInt(Number.parseInt(hex || "0", 16));
  }, 0n);
}

/**
 * Parse CIDR notation to range information
 */
export function parseCIDR(cidr: string): {
  start: number | bigint;
  end: number | bigint;
  prefix: number;
  version: 4 | 6;
} {
  const [ip, prefixStr] = cidr.split("/");

  // Determine IP version
  let version: 4 | 6;
  if (isIPv4(ip)) {
    version = 4;
  } else if (isIPv6(ip)) {
    version = 6;
  } else {
    throw new Error("Invalid IP address in CIDR");
  }

  // Parse prefix length
  const prefix = Number.parseInt(prefixStr, 10);
  if (version === 4 && (prefix < 0 || prefix > 32)) {
    throw new Error("Invalid IPv4 prefix length");
  }
  if (version === 6 && (prefix < 0 || prefix > 128)) {
    throw new Error("Invalid IPv6 prefix length");
  }

  // Calculate start and end addresses
  if (version === 4) {
    const ipInt = ipv4ToInt(ip);
    // Use arithmetic to avoid signed 32-bit bitwise overflow for addresses
    // with the high bit set (>= 128.0.0.0) and to support a /0 prefix.
    const size = 2 ** (32 - prefix);
    const start = Math.floor(ipInt / size) * size;
    const end = start + size - 1;
    return { start, end, prefix, version };
  } else {
    const ipBigInt = ipv6ToBigInt(ip);
    const mask = ~((1n << BigInt(128 - prefix)) - 1n);
    const start = ipBigInt & mask;
    const end = start + ((1n << BigInt(128 - prefix)) - 1n);
    return { start, end, prefix, version };
  }
}

/**
 * Check if an IP address is within a CIDR range
 */
export function ipInRange(cidr: string, ip: string): boolean {
  try {
    const range = parseCIDR(cidr);
    if (range.version === 4 && !isIPv4(ip)) return false;
    if (range.version === 6 && !isIPv6(ip)) return false;

    if (range.version === 4) {
      const ipInt = ipv4ToInt(ip);
      return ipInt >= (range.start as number) && ipInt <= (range.end as number);
    } else {
      const ipBigInt = ipv6ToBigInt(ip);
      return (
        ipBigInt >= (range.start as bigint) && ipBigInt <= (range.end as bigint)
      );
    }
  } catch {
    return false;
  }
}
