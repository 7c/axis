// whoisserver-world ships partially-typed `.ts` source that imports the untyped
// "punycode/" module. This ambient declaration keeps `tsc` happy when it follows
// into the dependency's source. (Our own code does not use punycode directly.)
declare module "punycode/";
