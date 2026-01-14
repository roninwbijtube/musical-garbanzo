



/** @param {NS} ns */
export async function main(ns) {
const visited = new Set();    // Keeps track of already seen servers
const stack = ["home"]; // starts scanning from home directory
const results = []; //store server info objects here 

while (stack.length > 0 ) {
  const server = stack.pop(); //take the next server to explore

  if (!visited.has(server)) {
    visited.add(server);   //Mark it as visited
    ns.tprint(server);    //print it to the terminal 

      
    const neighbors = ns.scan(server); 
    for (const neighbor of ns.scan(server)) {
      if (!visited.has(neighbor)) {
        stack.push(neighbor);
      }
    }
    // gather financial + security stats
const maxMoney = ns.getServerMaxMoney(server);
const curMoney = ns.getServerMoneyAvailable(server);
const minSec = ns.getServerMinSecurityLevel(server);
const curSec = ns.getServerSecurityLevel(server);
const reqHack = ns.getServerRequiredHackingLevel(server);
const growth = ns.getServerGrowth(server);

// Store the data
results.push({
  server,
  maxMoney,
  curMoney,
  minSec,
  curSec,
  reqHack,
  growth,
  })
 
  }
}
 ns.tprint("RESULTS:", JSON.stringify(results));
 ns.write("servers.txt", JSON.stringify(results), "w")

 // Extract just the server names for autoroot 
 const serverNames = results.map(r => r.server);
 ns.write("servernames.txt", JSON.stringify(serverNames), "w")

 
// Sort by max money descending (Richest first)
const playerHack = ns.getHackingLevel();
const hackable = results.filter(r => r.reqHack <= playerHack && r.maxMoney > 0);
const best = hackable.sort ((a, b) => b.maxMoney - a.maxMoney)[0];

results.sort((a, b) => b.maxMoney - a.maxMoney);

// Print a beautiful header
ns.tprint ("==================================================");
ns.tprint ("       SERVER MONEY MAP - BIRTHDAY EDITION        ") ;
ns.tprint ("==================================================");

//print each server in clear format
for (const r of results) {
  const isBest = best && r.server === best.server;

  const line =
    `${r.server.padEnd(20)} | ` +
    `Max: ${ns.nFormat(r.maxMoney, "0.0a").padEnd(6)} | ` +
    `Cur: ${ns.nFormat(r.curMoney, "0.0a").padEnd(6)} | ` +
    `Sec: ${r.curSec.toFixed(1)}/${r.minSec.toFixed(1)} | ` +
    `ReqHack: ${r.reqHack.toString().padEnd(3)} | ` +
    `Growth ${r.growth} `

    if (isBest) {
      ns.tprint ("===============BEST TARGET==================");
      ns.tprint(line);
      ns.tprint ("===============BEST TARGET==================");
    } else {
      ns.tprint(line);
    }

}

ns.tprint ("==================================================");
ns.tprint ("     Scan Completed. Go get that bag, king!       ")
}

