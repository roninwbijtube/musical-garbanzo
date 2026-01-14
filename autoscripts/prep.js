export async function main(ns) {
    const target = ns.args[0];

    while (true) {
        const sec = ns.getServerSecurityLevel(target);
        const minSec = ns.getServerMinSecurityLevel(target);
        const money = ns.getServerMoneyAvailable(target);
        const maxMoney = ns.getServerMaxMoney(target);

        if (sec > minSec) {
            await ns.weaken(target);
        } else if (money < maxMoney) {
            await ns.grow(target);
        } else {
            break; // PREP COMPLETE
        }
    }
}