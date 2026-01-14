/** @param {NS} ns */
export async function main(ns) {
const a = ns.args[0];

ns.tprint(ns.getPurchasedServerCost(a));
}