/** @param {NS} ns */
export async function main(ns) {
    const visited = new Set();
    const stack = ["home"];
    const results = [];

    // SCAN LOOP
    while (stack.length > 0) {
        const server = stack.pop();
        if (!visited.has(server)) {
            visited.add(server);
            ns.tprint(server);

            // push neighbors
            for (const neighbor of ns.scan(server)) {
                if (!visited.has(neighbor)) {
                    stack.push(neighbor);
                }
            }

            // gather stats
            const maxMoney = ns.getServerMaxMoney(server);
            const minSec = ns.getServerMinSecurityLevel(server);
            const curSec = ns.getServerSecurityLevel(server);
            const reqHack = ns.getServerRequiredHackingLevel(server);
            const secFactor = curSec / minSec;
            const hasRoot = ns.hasRootAccess(server);

            // ⭐ ADDED: compute moneyPct + hackChance
            const money = ns.getServerMoneyAvailable(server);
            const moneyPct = maxMoney > 0 ? money / maxMoney : 0;
            const hackChance = ns.hackAnalyzeChance(server);

            // store object
            results.push({
                name: server,
                maxMoney,
                secFactor,
                reqHack,
                hasRoot,
                moneyPct,      // ⭐ ADDED
                minSec,        // ⭐ ADDED
                curSec,        // ⭐ ADDED
                hackChance     // ⭐ ADDED
            });
        }
    }

    // FILTERING
    const playerHack = ns.getHackingLevel();
    const hackable = results.filter(r =>
        r.hasRoot &&
        r.maxMoney > 0 &&
        r.reqHack <= playerHack &&
        r.secFactor <= 2 &&
        r.name !== "home"
    );

    // ⭐ ADDED: assign hack-ready bonus
    for (const r of hackable) {
        if (r.moneyPct >= 0.99 && r.curSec <= r.minSec + 0.5 && r.hackChance >= 0.5) {
            r.hackReadyBonus = 1e12;   // absurdly large to force top ranking
        } else {
            r.hackReadyBonus = 0;
        }
    }

    // SORT + PICK BEST
    const best = hackable.sort((a, b) =>
        (b.hackReadyBonus + b.maxMoney) -
        (a.hackReadyBonus + a.maxMoney)
    )[0];

    // OUTPUT
    if (best) {
        ns.tprint(`Best target: ${best.name}`);
        ns.write("/data/victim.txt", best.name, "w")
    } else {
        ns.tprint("No valid targets found.");
    }
}