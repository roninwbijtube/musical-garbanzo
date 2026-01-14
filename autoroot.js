/** @param {NS} ns */
export async function main(ns) {
const maxPorts = ns.args[0] ?? 0; // default to 0 ports if no value added
const servers = JSON.parse(ns.read("servernames.txt"));

for (const host of servers) {
  if (host === "home") continue; // skip home

  // Skip if already rooted
if(ns.hasRootAccess(host)) continue;

const required = ns.getServerNumPortsRequired(host);

// only attempt servers we *could* root
if (required <= maxPorts) {
// For now we only handle 0 port required
if (required === 0) {
  ns.nuke(host);
  ns.tprint(`Rooted (0 ports): ${host}`)

   }
  }
 }
}