/** @param {NS} ns **/
export async function main(ns) {
    ns.disableLog("ALL");

    const target = ns.args[0];
    if (!target) {
        ns.tprint("ERROR: No target provided to serverBatcher.js");
        return;
    }

    const host = ns.getHostname();

    const hackFraction = 0.1;  // steal ~10% per batch
    const spacing      = 200;  // ms between operations in a batch
    const safetyGap    = 500;  // ms between full waves

    while (true) {
        const player = ns.getPlayer();
        let server = ns.getServer(target);

        if (server.hackDifficulty > server.minDifficulty + 0.5 ||
            server.moneyAvailable < server.moneyMax * 0.99) {
            await prepServer(ns, target, host);
            server = ns.getServer(target);
        }

        const s = ns.getServer(target);
        const p = player;

        const hackTime = ns.formulas.hacking.hackTime(s, p);
        const growTime = ns.formulas.hacking.growTime(s, p);
        const weakTime = ns.formulas.hacking.weakenTime(s, p);

        const hackPercent = ns.formulas.hacking.hackPercent(s, p);
        const hackThreads = Math.floor(hackFraction / hackPercent);
        if (hackThreads < 1) {
            ns.print(`Hack threads <1 for ${target}, sleeping...`);
            await ns.sleep(5000);
            continue;
        }

        const growThreads = Math.ceil(
            ns.formulas.hacking.growThreads(s, p, s.moneyMax)
        );

        const weakenPerThread   = ns.weakenAnalyze(1);
        const weakenHackThreads = Math.ceil(ns.hackAnalyzeSecurity(hackThreads) / weakenPerThread);
        const weakenGrowThreads = Math.ceil(ns.growthAnalyzeSecurity(growThreads) / weakenPerThread);

        const hRam = ns.getScriptRam("hOnce.js");
        const gRam = ns.getScriptRam("gOnce.js");
        const wRam = ns.getScriptRam("wOnce.js");

        const batchRam =
            hackThreads * hRam +
            growThreads * gRam +
            (weakenHackThreads + weakenGrowThreads) * wRam;

        const maxRam  = ns.getServerMaxRam(host);
        const usedRam = ns.getServerUsedRam(host);
        const freeRam = maxRam - usedRam;

        if (batchRam > freeRam * 0.9) {
            ns.print(`Not enough RAM on ${host} for full batch. batchRam=${batchRam}, free=${freeRam}`);
            await ns.sleep(1000);
            continue;
        }

        const maxBatches    = Math.max(1, Math.floor(freeRam / batchRam));
        const batchesToRun  = Math.min(maxBatches, 150); // stability cap

        ns.print(
            `Host=${host} Target=${target} ` +
            `Batches=${batchesToRun} hack=${hackThreads} grow=${growThreads} ` +
            `wH=${weakenHackThreads} wG=${weakenGrowThreads}`
        );

        for (let i = 0; i < batchesToRun; i++) {
            const offset = i * spacing;

            // Desired hit order on target:
            // 1) weaken (hack)
            // 2) weaken (grow)
            // 3) grow
            // 4) hack
            //
            // So we schedule with different delays that align on hit-time.

            const wHackDelay = spacing * 0 + offset;
            const wGrowDelay = spacing * 1 + offset;
            const growDelay  = weakTime - growTime + spacing * 2 + offset;
            const hackDelay  = weakTime - hackTime + spacing * 3 + offset;

            ns.exec("wOnce.js", host, weakenHackThreads, target, wHackDelay);
            ns.exec("wOnce.js", host, weakenGrowThreads, target, wGrowDelay);
            ns.exec("gOnce.js", host, growThreads, target, growDelay);
            ns.exec("hOnce.js", host, hackThreads, target, hackDelay);
        }

        await ns.sleep(weakTime + safetyGap);
    }
}

async function prepServer(ns, target, host) {
    const s = ns.getServer(target);
    const weakenRam = ns.getScriptRam("wOnce.js");
    const growRam   = ns.getScriptRam("gOnce.js");

    const maxRam  = ns.getServerMaxRam(host);
    const usedRam = ns.getServerUsedRam(host);
    const freeRam = maxRam - usedRam;

    const weakenThreads = Math.floor(freeRam / (weakenRam + 0.001));
    const growThreads   = Math.floor(freeRam / (growRam + 0.001));

    if (s.hackDifficulty > s.minDifficulty + 0.5 && weakenThreads > 0) {
        ns.exec("wOnce.js", host, weakenThreads, target, 0);
        await ns.sleep(ns.getWeakenTime(target) + 100);
    } else if (s.moneyAvailable < s.moneyMax * 0.99 && growThreads > 0) {
        ns.exec("gOnce.js", host, growThreads, target, 0);
        await ns.sleep(ns.getGrowTime(target) + 100);
    } else {
        await ns.sleep(1000);
    }
}