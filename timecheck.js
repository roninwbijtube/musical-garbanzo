/** @param {NS} ns */
export async function main(ns) {
const target = ns.args[0];

ns.tprint("Hack time:   "  + ns.tFormat(ns.getHackTime(target)));
ns.tprint("Grow time:   "  + ns.tFormat(ns.getGrowTime(target)));
ns.tprint("Weaken time:   "  + ns.tFormat(ns.getWeakenTime(target)));
 
 }
