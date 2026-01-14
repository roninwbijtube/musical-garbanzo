/** @param {NS} ns */
export async function main(ns) {
  ns.disableLog("ALL");

  // Worker scripts
  const hackScript = "hack.js";
  const growScript = "grow.js";
  const weakenScript = "weaken.js";

  // get data about last decision to compare further down the code

  const lastDecisionFile = "/temp/lastDecision.txt"



  // 1. Get the decision from the brain then compare it to the last decision made
  const decision = await getDecision(ns);
  const { action, target } = decision;

  const last = ns.read(lastDecisionFile).trim();
  const current = `${action} ${target}`;

  ns.write(lastDecisionFile, current, "w");

  ns.tprint(`Deploying ${action.toUpperCase()} on ${target}`);

function getRootedServers(ns) {
  const raw = ns.read("servernames.txt").split("\n");
  if (!raw) return []; //failsafe if file is empty

  const servers = JSON.parse(raw);
  return servers.filter(s => ns.hasRootAccess(s));
 }

  //3. Deploy to each server
  const servers = getRootedServers(ns).filter(s => ns.getServerMaxRam(s) > 0);
  for (const server of servers) {
    if (server === "home") continue;
    if (!ns.hasRootAccess(server)) continue;

    // Kill old scripts becuase the decision changed
    ns.killall(server);

    // Copy worker scripts if not already uploaded to the server
    for (const file of [hackScript, growScript, weakenScript]) {
     if (!ns.fileExists(file, server)) {
      await ns.scp(file, server);
     }
    }

  

    // Calculate RAM available
    const freeRam = ns.getServerMaxRam(server) - ns.getServerUsedRam(server);

  // worker timings

  const hackTime = ns.getHackTime(target);
  const growTime = ns.getGrowTime(target);
  const weakenTime = ns.getWeakenTime(target);

  // worker delays

  const weakenDelay = 0;
  const growDelay = weakenTime - growTime - 50;
  const hackDelay = weakenTime - hackTime - 100;

    // Pick script based on action
    const script =
      action === "hack" ? hackScript :
        action === "grow" ? growScript :
          weakenScript;

    const ramCost = ns.getScriptRam(script);
    const threads = Math.floor(freeRam / ramCost);

    if (threads > 0) {
      if (!ns.isRunning(script, server, target)) {
        ns.exec(script, server, threads, target);
      ns.tprint(`${server} running ${script} x${threads}`);
}
    }

  }
  ns.tprint(`Deployment complete.`);
  await ns.sleep(200);
}



// Helper = ask brain for a decision

async function getDecision(ns) {
  //Run brain.js and save a decision
  const outputFile = "/temp/decision.txt";



  // run brain.js with output redirected
  const pid = ns.exec("brain.js", "home", 1, outputFile);

  // wait for brain to finish
  while (ns.isRunning(pid)) {
    await ns.sleep(50);
  }

  // read output file
  const text = ns.read(outputFile);

  // parse the decision
  const action = text.match(/Decision:\s*(.+)/)[1].trim().toLowerCase();
  const target = text.match(/Target:\s*(.+)/)[1].trim();

  return { action, target };

}

