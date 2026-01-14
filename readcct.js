/** @param {NS} ns **/
export async function main(ns) {
    const host = ns.args[0];
    const file = ns.args[1];

    const desc = ns.codingcontract.getDescription(file, host);
    const data = ns.codingcontract.getData(file, host);
    const type = ns.codingcontract.getContractType(file, host);

    ns.tprint("=== Coding Contract ===");
    ns.tprint("Host: " + host);
    ns.tprint("File: " + file);
    ns.tprint("Type: " + type);
    ns.tprint("Description:\n" + desc);
    ns.tprint("Data:\n" + JSON.stringify(data));
}