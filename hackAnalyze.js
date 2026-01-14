/** @param {NS} ns */
export async function main(ns) {
const target = ns.args[0];
ns.tprint("Hack % per thread on " + target + ": " + (ns.hackAnalyze(target) * 100).toFixed(4) + "%")
ns.tprint("Money per thread: $" + ns.formatNumber(ns.hackAnalyze(target) * ns.getServerMaxMoney(target)));

}