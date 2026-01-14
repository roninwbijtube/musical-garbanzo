/** @param {NS} ns */
export async function main(ns) {
const visited = new Set();    // Keeps track of already seen servers
const stack = ["home"]; // starts scanning from home directory

while (stack.length > 0 ) {
  const server = stack.pop(); //take the next server to explore

  if (!visited.has(server)) {
    visited.add(server);   //Mark it as visited
    ns.tprint(server);    //print it to the terminal 

    //scan connected servers
    const neighbors = ns.scan(server);
    for (const n of neighbors) {
      if (!visited.has(n)) {
        stack.push(n);
      }
    }
  }
}
}