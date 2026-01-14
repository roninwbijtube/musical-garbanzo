/** @param {NS} ns **/
export async function main(ns) {
    ns.disableLog("ALL");

    // 1. Pick the best target using your scanner logic
    // For now, we re-run the logic here. Later we can import from your scanner.
    const servers = getAllServers(ns);
    const playerHack = ns.getHackingLevel();

    const hackable = servers
        .map(s => getServerInfo(ns, s))
        .filter(r => r.reqHack <= playerHack && r.maxMoney > 0);

    // Sort by max money descending
    hackable.sort((a, b) => b.maxMoney - a.maxMoney);

    const target = hackable[0];
    if (!target) {
        ns.tprint("No valid target found.");
        return;
    }

    // 2. Read the server's current state
    const moneyRatio = target.curMoney / target.maxMoney;
    const secDiff = target.curSec - target.minSec;

    // 3. Decide what action is needed
    let action = "";

    if (secDiff > 5) {
        action = "weaken";
    } else if (moneyRatio < 0.75) {
        action = "grow";
    } else {
        action = "hack";
    }

    // 4. Output the decision
   const outputFile = ns.args[0];
   const text =
   `Decision: ${action}\n` +
   `Target: ${target.server}\n` ;

   ns.write (outputFile, text, "w");
}

// ----------------------------
// Helper functions
// ----------------------------

// BFS scan to get all servers
function getAllServers(ns) {
    const visited = new Set();
    const stack = ["home"];
    const servers = [];

    while (stack.length > 0) {
        const server = stack.pop();
        if (!visited.has(server)) {
            visited.add(server);
            servers.push(server);
            for (const n of ns.scan(server)) {
                if (!visited.has(n)) stack.push(n);
            }
        }
    }
    return servers;
}

// Collect server stats
function getServerInfo(ns, server) {
    return {
        server,
        maxMoney: ns.getServerMaxMoney(server),
        curMoney: ns.getServerMoneyAvailable(server),
        minSec: ns.getServerMinSecurityLevel(server),
        curSec: ns.getServerSecurityLevel(server),
        reqHack: ns.getServerRequiredHackingLevel(server),
        growth: ns.getServerGrowth(server)
    };
}