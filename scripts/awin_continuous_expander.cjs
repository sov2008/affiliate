function runExpansionBatch() {
  console.warn('[Awin Continuous Ingestion] Skipped: scored advertiser data does not confirm active coupon terms.');
  return 0;
}

if (require.main === module) {
  runExpansionBatch();
}

module.exports = { runExpansionBatch };
