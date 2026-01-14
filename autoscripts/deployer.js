/** @param {NS} ns **/
import { getPlan } from "brain.js";

export async function main(ns) {
    ns.disableLog("ALL");

    const weakenScript = "/scripts/weaken.js";
    const growScript   = "/scripts/grow.js";
    const hackScript   = "/scripts/hack.js";

    while (true) {
        const plan = getPlan(ns);
    

        plan.sort((a, b) => a.priority - b.priority);

        // Get all rooted servers EXCEPT home
    const servers = getAllServers(ns)
    .filter(s => ns.hasRootAccess(s) && s !== "home");
    
        // Clear old scripts
        for (const s of servers) {
            if (s !== "home") ns.killall(s);
        }

        // Execute plan
        for (const job of plan) {
            const script = pickScript(job.action, weakenScript, growScript, hackScript);
            distributeWork(ns, servers, script, job.target);
        }

        await ns.sleep(2000);
    }
}

// ----------------------------
// BOTNET SCANNING
// ----------------------------
function getAllServers(ns) {
    const visited = new Set(["home"]);
    const stack = ["home"];

    while (stack.length > 0) {
        const host = stack.pop();
        for (const next of ns.scan(host)) {
            if (!visited.has(next)) {
                visited.add(next);
                stack.push(next);
            }
        }
    }
    return [...visited];
}

// ----------------------------
// PICK SCRIPT BASED ON ACTION
// ----------------------------
function pickScript(action, weakenScript, growScript, hackScript) {
    if (action === "weaken") return weakenScript;
    if (action === "grow")   return growScript;
    if (action === "hack")   return hackScript;
    return growScript;
}

// ----------------------------
// DISTRIBUTE THREADS ACROSS BOTNET
// ----------------------------
function distributeWork(ns, servers, script, target) {
    const ramCost = ns.getScriptRam(script);

    for (const s of servers) {
        const free = ns.getServerMaxRam(s) - ns.getServerUsedRam(s);
        const threads = Math.floor(free / ramCost);

        if (threads > 0) {
            ns.scp(script, s);
            ns.exec(script, s, threads, target);
        }
    }
}