/** @param {NS} ns **/
export async function main(ns) {
    const answer = ns.args[0];
    const host = ns.args[1];
    const file = ns.args[2];
    

    const result = ns.codingcontract.attempt(answer, file, host);

    ns.tprint("Result: " + result);
}