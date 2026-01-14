/** @param {NS} ns */
export async function main(ns) {
  const manualName = ns.args[0];
  const ram = ns.args[1] || 8192;

ns.purchaseServer(manualName, ram);
}