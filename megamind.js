/** @param {NS} ns **/
export async function main(ns) {
    ns.disableLog("ALL");



    while (true) {
        const victim = ns.read("/data/victim.txt").trim();  
        if (!victim) {
            await ns.sleep(2000);
            continue;
        }

        const money = ns.getServerMoneyAvailable(victim);
        const maxMoney = ns.getServerMaxMoney(victim);
        const minSec = ns.getServerMinSecurityLevel(victim);
        const curSec = ns.getServerSecurityLevel(victim);
        const hackChance = ns.hackAnalyzeChance(victim);

        const moneyPct = maxMoney > 0 ? money / maxMoney : 0;
        const secReady = curSec <= minSec + 0.5;
        const moneyReady = moneyPct >= 0.99;
        const chanceReady = hackChance >= 0.5;

        const hackReady = secReady && moneyReady && chanceReady;

        // -----------------------------
        // DEPLOYER GUARD BLOCK
        // -----------------------------

        // PID‑0 check: is deployer already running?       

        if (ns.isRunning("/autoscripts/deployer.js", "home")) {
            // deployer already running, don't start another
            await ns.sleep(15000);
            continue;
        }

        // RAM guard: ensure deployer can launch safely
        const ramNeeded = ns.getScriptRam("/autoscripts/deployer.js");
        const freeRam = ns.getServerMaxRam("home") - ns.getServerUsedRam("home");

        if (freeRam < ramNeeded) {
            // not enough RAM to safely launch deployer
            await ns.sleep(15000);
            continue;
        }

        // -----------------------------
        // DECISION: PREP OR HGW
        // -----------------------------

        if (hackReady) {
            // Server is hack-ready → deploy HGW
            ns.print(`Deployer start on ${victim}`);
            ns.exec("/autoscripts/deployer.js", "home", 1, victim); }
             else {
            // Server needs prep → run prep script
            ns.print(`Prepping ${victim}`);
            ns.run("prep.js", 1, victim);
        }

        await ns.sleep(2000);
    }
}