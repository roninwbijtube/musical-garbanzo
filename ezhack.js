/** @param {NS} ns */
export async function main(ns) {
  const target = "silver-helix";
  const hackTime = ns.getHackTime(target);

  while (true) {
    await ns.hack(target);
    await ns.sleep(hackTime * 0.1);
  }

}