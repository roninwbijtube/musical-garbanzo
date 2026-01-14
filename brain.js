/** @param {NS} ns **/
export async function main(ns) {
    const plan = getPlan(ns);
    ns.tprint(JSON.stringify(plan, null, 2));
}

// MAIN DECISION FUNCTION
export function getPlan(ns) {
    const mainTarget = "max-hardware";
    const xpTarget = pickXpTarget(ns);

    const money = ns.getServerMoneyAvailable(mainTarget);
    const maxMoney = ns.getServerMaxMoney(mainTarget);
    const sec = ns.getServerSecurityLevel(mainTarget);
    const minSec = ns.getServerMinSecurityLevel(mainTarget);

    const moneyPct = money / maxMoney;

    // --- MAIN TARGET LOGIC ---
    let mainAction = "grow";
    let allowHack = false;

    if (sec > minSec + 2) {
        mainAction = "weaken";
    } else if (moneyPct < 0.80) {
        mainAction = "grow";
    } else if (moneyPct > 0.95 && sec <= minSec + 1) {
        mainAction = "hack";
        allowHack = true;
    }

    // --- BUILD PLAN ---
    const plan = [
        {
            target: mainTarget,
            action: mainAction,
            priority: 1,
            allowHack: allowHack,
            reason: reasonFor(mainAction, moneyPct, sec, minSec)
        },
        {
            target: xpTarget,
            action: "weaken",
            priority: 2,
            allowHack: false,
            reason: "xp farm"
        }
    ];

    return plan;
}

// PICK XP FARM
function pickXpTarget(ns) {
    const candidates = [
        "phantasy",
        "omega-net",
        "silver-helix",
        "the-hub",
        "computek"
    ];

    for (const s of candidates) {
        if (ns.serverExists(s) && ns.hasRootAccess(s)) return s;
    }

    return "n00dles"; // fallback
}

// HUMAN-READABLE REASONING
function reasonFor(action, moneyPct, sec, minSec) {
    if (action === "weaken") return "security too high";
    if (action === "grow" && moneyPct < 0.8) return "money low";
    if (action === "hack") return "server full + stable";
    return "default";
}