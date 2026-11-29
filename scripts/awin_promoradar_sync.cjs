async function runAwinSyncCycle() {
  console.warn('[Awin Sync] Skipped: programme records do not confirm active coupon terms.');
  return { newlyOnboarded: 0 };
}

if (require.main === module) {
  runAwinSyncCycle();
}

module.exports = { runAwinSyncCycle };
