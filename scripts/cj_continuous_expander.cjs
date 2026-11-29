function ingestCjAdvertisers() {
  console.warn('[CJ Continuous Ingestion] Skipped: joined-advertiser data does not confirm active coupon terms.');
  return 0;
}

if (require.main === module) {
  ingestCjAdvertisers();
}

module.exports = { ingestCjAdvertisers };
