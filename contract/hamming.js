/** @param {NS} ns **/
export async function main(ns) {
    const s = "0100100000000100000000000000111111111100100101010010111011001100";

    const n = s.length;
    const bits = s.split("").map(x => Number(x));

    // Find parity positions: 0 and powers of 2
    const parityPositions = [0];
    for (let p = 1; p < n; p <<= 1) parityPositions.push(p);

    // Function to compute parity at a given parity position p
    function checkParity(p) {
        let count = 0;
        if (p === 0) {
            // parity 0: all bits
            for (let i = 0; i < n; i++) count += bits[i];
        } else {
            let i = p;
            const block = p;
            while (i < n) {
                for (let j = 0; j < block && i + j < n; j++) {
                    count += bits[i + j];
                }
                i += 2 * block;
            }
        }
        return count % 2; // 0 = OK (even), 1 = fail (odd)
    }

    // Compute syndrome from parity bits (excluding p=0)
    let syndrome = 0;
    for (let p of parityPositions) {
        const fail = checkParity(p);
        if (p === 0) continue;        // skip for syndrome, use only as global parity
        if (fail) syndrome ^= p;      // XOR parity positions that fail
    }
    const globalFail = checkParity(0);

    // Decide what to do
    if (syndrome !== 0 && globalFail === 1) {
        // Single-bit error at index = syndrome
        bits[syndrome] ^= 1;
    } else if (syndrome === 0 && globalFail === 1) {
        // Error in parity bit at position 0
        bits[0] ^= 1;
    } else if (syndrome !== 0 && globalFail === 0) {
        // Two-bit error in normal Hamming logic...
        // But contract says "possible altered bit": in practice you should still flip at 'syndrome'
        bits[syndrome] ^= 1;
    } // else: no error

    // Remove parity positions to get data bits
    const paritySet = new Set(parityPositions);
    const dataBits = [];
    for (let i = 0; i < n; i++) {
        if (!paritySet.has(i)) dataBits.push(bits[i]);
    }

    const dataStr = dataBits.join("");
    const value = parseInt(dataStr, 2);
    ns.tprint("data bits: " + dataStr);
    ns.tprint("decimal: " + value);
}