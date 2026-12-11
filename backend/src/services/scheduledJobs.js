import { checkScheduledUnlocks } from "./scheduledUnlockService.js";
import {
  checkOverdueTasks,
  checkNoProgressTasks,
  checkDependencyRisks,
  checkEffortAnomalies,
  checkTeamBottlenecks,
} from "./riskDetectionService.js";

const riskChecks = {
  overdue: checkOverdueTasks,
  noProgress: checkNoProgressTasks,
  dependency: checkDependencyRisks,
  effortAnomaly: checkEffortAnomalies,
  teamBottleneck: checkTeamBottlenecks,
};

// Run every risk detector; one failing check does not stop the others
export const runRiskChecks = async () => {
  const results = {};

  for (const [name, check] of Object.entries(riskChecks)) {
    try {
      results[name] = await check();
    } catch (error) {
      console.error(`${name} risk check failed:`, error);
      results[name] = { error: error.message };
    }
  }

  return results;
};

export const runScheduledUnlocks = async () => {
  try {
    await checkScheduledUnlocks();
    return { ok: true };
  } catch (error) {
    console.error("Scheduled unlock check failed:", error);
    return { error: error.message };
  }
};

// Used by the cron endpoint on Vercel, where in-process cron cannot run
export const runAllJobs = async () => ({
  ranAt: new Date(),
  scheduledUnlocks: await runScheduledUnlocks(),
  risks: await runRiskChecks(),
});
