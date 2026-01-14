import { getBestTargets } from "formulasTargetSelector.js";

/** @param {NS} ns **/
export async function main(ns) {
    ns.disableLog("ALL");

    const targetsCount     = 8;
    const serversPerTarget = 2;
    const minRamForBig     = 65536; // 64TB = 65536 GB

    const targets = getBestTargets(ns, targetsCount);
    if (targets.length === 0) {
        ns.tprint("No valid targets found.");
        return;
    }

    const purchased = ns.getPurchasedServers()
        .map(host => ({ host, ram: ns.getServerMaxRam(host) }))
        .sort((a, b) => b.ram - a.ram);

    const bigServers = purchased.filter(s => s.ram >= minRamForBig);

    if (bigServers.length < targetsCount * serversPerTarget) {
        ns.tprint(
            `WARNING: Need ${targetsCount * serversPerTarget} big servers, ` +
            `only have ${bigServers.length}. Will use as many as possible.`
        );
    }

    const scripts = ["serverBatcher.js", "hOnce.js", "gOnce.js", "wOnce.js", "formulasTargetSelector.js"]
    ;

    for (const s of bigServers) {
        await ns.scp(scripts, s.host, "home");
    }

    let idx = 0;
    for (let i = 0; i < targets.length; i++) {
        const target = targets[i].hostname;

        for (let j = 0; j < serversPerTarget; j++) {
            if (idx >= bigServers.length) break;

            const server = bigServers[idx].host;
            idx++;

            ns.killall(server);

            const pid = ns.exec("serverBatcher.js", server, 1, target);
            ns.tprint(`Assigned ${server} -> ${target} (pid ${pid})`);
        }
    }

    ns.tprint("Distributed batcher setup complete.");
}