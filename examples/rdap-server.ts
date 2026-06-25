/**
 * RDAP Server Example
 */

import { createRdapServer } from "../src/server";

console.log("🌐 RDAP Server Example\n");

// Basic RDAP server - uses bootstrap to find authoritative servers
const server = createRdapServer();

// Bind on all interfaces so the server is reachable from other hosts
server.serve(18080, "0.0.0.0");
