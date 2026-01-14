export async function main(ns) {
    const target = ns.args[0];
    const host = ns.getHostname();

    // RAM costs
    const weakenRam = ns.getScriptRam("weaken.js");
    const growRam   = ns.getScriptRam("grow.js");
    const hackRam   = ns.getScriptRam("hack.js");

    while (true) {
        // Recalculate timing every loop (CRITICAL)
        const weakenTime = ns.getWeakenTime(target);
        const growTime   = ns.getGrowTime(target);
        const hackTime   = ns.getHackTime(target);

        // Calculate threads for a 10% hack batch
        const maxMoney = ns.getServerMaxMoney(target);
        const hackThreads = Math.floor(0.1 * maxMoney / ns.hackAnalyze(target));
        const growThreads = Math.ceil(ns.growthAnalyze(target, 1.1));
        const weakenThreads = Math.ceil(
            (hackThreads * 0.002 + growThreads * 0.004) / 0.05
        );

        // Total RAM needed for a full batch
        const batchCost =
            hackThreads * hackRam +
            growThreads * growRam +
            weakenThreads * weakenRam;

        // Check free RAM
        const free = ns.getServerMaxRam(host) - ns.getServerUsedRam(host);

        if (free < batchCost) {
            // Not enough RAM for a full batch — wait a bit and retry
            await ns.sleep(200);
            continue;
        }

        // Fire batch with offsets so they land in the right order
        ns.run("hack.js", hackThreads, target);
        await ns.sleep(50);

        ns.run("grow.js", growThreads, target);
        await ns.sleep(50);

        ns.run("weaken.js", weakenThreads, target);

        // Wait for the longest operation (weaken) to finish
        await ns.sleep(weakenTime + 200);
    }
}