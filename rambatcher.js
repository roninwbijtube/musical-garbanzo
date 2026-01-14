/** @param {NS} ns **/
export async function main(ns) {
    const target = ns.args[0];

    const weakenRam = ns.getScriptRam("weaken.js");
    const growRam = ns.getScriptRam("grow.js");
    const hackRam = ns.getScriptRam("hack.js");

    // If any script is missing, stop immediately
    if (weakenRam === 0 || growRam === 0 || hackRam === 0) {
        ns.tprint("ERROR: Missing weaken.js, grow.js, or hack.js on this server.");
        return;
    }

    while (true) {
        const free = ns.getServerMaxRam(ns.getHostname()) - ns.getServerUsedRam(ns.getHostname());

        if (free < weakenRam) {
            await ns.sleep(200);
            continue;
        }

        const weakenBudget = free * 0.5;
        const growBudget = free * 0.3;
        const hackBudget = free * 0.2;

        const weakenThreads = Math.max(0, Math.floor(weakenBudget / weakenRam));
        const growThreads = Math.max(0, Math.floor(growBudget / growRam));
        const hackThreads = Math.max(0, Math.floor(hackBudget / hackRam));

        if (weakenThreads > 0) ns.exec(ns.getHostname(), weakenThreads, target);
        if (growThreads > 0) ns.exec(ns.getHostname(), growThreads, target);
        if (hackThreads > 0) ns.exec(ns.getHostname(), hackThreads, target);

        await ns.sleep(200);
    }
}