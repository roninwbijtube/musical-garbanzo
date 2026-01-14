// batcher.js
/** @param {NS} ns **/
export async function main(ns) {
    const target = ns.args[0] || "n00dles";
    const host = ns.getHostname();

    // Tune these for how aggressive you want the batches
    const maxParallelBatches = 150;   // upper cap on how many batches at once
    const securityMargin = 1.0;     // extra weaken if needed
    const moneyTarget = 0.9;        // keep server at 90%+ of max money

    const hackScript = "hack.js";
    const growScript = "grow.js";
    const weakenScript = "weaken.js";

    const hackRam = ns.getScriptRam(hackScript);
    const growRam = ns.getScriptRam(growScript);
    const weakenRam = ns.getScriptRam(weakenScript);

    if (!ns.fileExists(hackScript, host) ||
        !ns.fileExists(growScript, host) ||
        !ns.fileExists(weakenScript, host)) {
        ns.tprint("Missing worker scripts (hack.js / grow.js / weaken.js)");
        return;
    }

    while (true) {
        const server = ns.getServer(target);
        const maxMoney = server.moneyMax;
        const currentMoney = server.moneyAvailable;
        const minSec = server.minDifficulty;
        const currentSec = server.hackDifficulty;

        // Recalculate available RAM each loop
        const maxRam = ns.getServerMaxRam(host);
        const usedRam = ns.getServerUsedRam(host);
        const freeRam = maxRam - usedRam;

        // Budget per batch so we don't blow all RAM on one
        const batchBudget = freeRam / maxParallelBatches;
        if (batchBudget < Math.min(hackRam, growRam, weakenRam)) {
            // Not enough RAM even for a single thread of anything
            await ns.sleep(200);
            continue;
        }

        // Decide whether this batch is hack-centered or grow-centered
        const needGrow = currentMoney < maxMoney * moneyTarget;
        const needWeaken = currentSec > minSec + securityMargin;

        // Estimate hack threads for small money slice
        // (0.05 = hack about 5% per batch)
        const hackPercentPerThread = ns.hackAnalyze(target);
        const desiredHackPercent = 0.05;
        let hackThreads = 0;
        if (!needGrow && hackPercentPerThread > 0) {
            hackThreads = Math.floor(desiredHackPercent / hackPercentPerThread);
        }

        if (hackThreads < 1 && !needGrow) {
            // If hack would be useless, just grow/weaken
            hackThreads = 0;
        }

        // Grow threads: try to push back toward max money
        let growThreads = 0;
        if (needGrow) {
            const growFactorNeeded = maxMoney / Math.max(currentMoney, 1);
            if (growFactorNeeded > 1) {
                const singleGrowEffect = ns.growthAnalyze(target, 2); // growth needed for x2
                growThreads = Math.ceil((growFactorNeeded / 2) * singleGrowEffect);
                growThreads = Math.min(growThreads, 2000); // safety cap
            }
        }

        // Weaken to offset sec increases
        // simple heuristic: 1 weaken per X hack/grow threads
        const weakenPerHack = 0.5;
        const weakenPerGrow = 0.25;

        let weakenThreads = 0;
        weakenThreads += Math.ceil(hackThreads * weakenPerHack);
        weakenThreads += Math.ceil(growThreads * weakenPerGrow);
        if (needWeaken) {
            // extra weaken if we're already above minSec
            weakenThreads += 5;
        }

        // Now fit this whole batch into batchBudget RAM
        const batchRamCost =
            hackThreads * hackRam +
            growThreads * growRam +
            weakenThreads * weakenRam;

        if (batchRamCost > batchBudget) {
            const scale = batchBudget / batchRamCost;

            hackThreads = Math.floor(hackThreads * scale);
            growThreads = Math.floor(growThreads * scale);
            weakenThreads = Math.floor(weakenThreads * scale);
        }

        // If after scaling there is nothing meaningful to do, skip this loop
        if (hackThreads < 1 && growThreads < 1 && weakenThreads < 1) {
            await ns.sleep(200);
            continue;
        }

        // Timings
        const tHack = ns.getHackTime(target);
        const tGrow = ns.getGrowTime(target);
        const tWeaken = ns.getWeakenTime(target);
        const delayStep = 100; // ms spacing inside a batch

        const now = Date.now();
        const weakenEnd = now + tWeaken + 3 * delayStep;
        const growEnd = weakenEnd - delayStep;
        const hackEnd = weakenEnd - 2 * delayStep;

        // Launch batch
        if (hackThreads > 0) {
            const delay = Math.max(0, hackEnd - now - tHack);
            ns.exec(hackScript, host, hackThreads, target, delay);
        }

        if (growThreads > 0) {
            const delay = Math.max(0, growEnd - now - tGrow);
            ns.exec(growScript, host, growThreads, target, delay);
        }

        if (weakenThreads > 0) {
            const delay = Math.max(0, weakenEnd - now - tWeaken);
            ns.exec(weakenScript, host, weakenThreads, target, delay);
        }

        // Small pause so we don't spam batches too close together
        await ns.sleep(200);
    }
}