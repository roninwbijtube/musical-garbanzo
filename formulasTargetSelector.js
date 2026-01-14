/** @param {NS} ns **/
export async function main(ns) {
    const count = ns.args[0] ?? 8;
    const targets = getBestTargets(ns, count);
    ns.tprint(`Top ${count} targets:`);
    for (const t of targets) {
        ns.tprint(
            `${t.hostname} | moneyMax=${ns.nFormat(t.moneyMax, "0.0a")} | ` +
            `secMin=${t.minDifficulty} | mps=${ns.nFormat(t.moneyPerSecond, "0.0a")}`
        );
    }
}

/**
 * Returns array of:
 * { hostname, moneyMax, minDifficulty, moneyPerSecond }
 */
export function getBestTargets(ns, count = 8) {
    const player = ns.getPlayer();
    const all = scanAll(ns);

    const candidates = [];

    for (const host of all) {
        if (host === "home") continue;
        const s = ns.getServer(host);
        if (!s.hasAdminRights) continue;
        if (s.moneyMax <= 0) continue;
        if (s.requiredHackingSkill > player.hacking * 1.2) continue;

        const server = ns.getServer(host);
        server.hackDifficulty = server.minDifficulty;
        server.moneyAvailable = server.moneyMax;

        const hackChance  = ns.formulas.hacking.hackChance(server, player);
        const hackPercent = ns.formulas.hacking.hackPercent(server, player);
        const hackTime    = ns.formulas.hacking.hackTime(server, player);

        const moneyPerHack    = server.moneyMax * hackPercent;
        const moneyPerSecond  = (moneyPerHack * hackChance) / (hackTime / 1000);

        candidates.push({
            hostname: host,
            moneyMax: server.moneyMax,
            minDifficulty: server.minDifficulty,
            moneyPerSecond
        });
    }

    candidates.sort((a, b) => b.moneyPerSecond - a.moneyPerSecond);
    return candidates.slice(0, count);
}

function scanAll(ns) {
    const seen = new Set(["home"]);
    const stack = ["home"];

    while (stack.length > 0) {
        const host = stack.pop();
        for (const n of ns.scan(host)) {
            if (!seen.has(n)) {
                seen.add(n);
                stack.push(n);
            }
        }
    }
    return [...seen];
}