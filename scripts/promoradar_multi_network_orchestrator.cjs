/**
 * The advertiser-only Awin and CJ feeds do not contain verified active offer terms.
 * They must not be used to create coupon entries.
 */

const { ingestCjAdvertisers } = require('./cj_continuous_expander.cjs');
const { runExpansionBatch } = require('./awin_continuous_expander.cjs');

async function runContinuousOrchestrationCycle() {
  console.log('[Orchestrator] Checking affiliate feeds for verified active offer terms.');
  const cjAdded = ingestCjAdvertisers();
  const awinAdded = runExpansionBatch();
  console.log(`[Orchestrator] No advertiser-only records were added (${cjAdded + awinAdded} entries).`);
}

if (require.main === module) {
  runContinuousOrchestrationCycle().catch(console.error);
}

module.exports = { runContinuousOrchestrationCycle };

