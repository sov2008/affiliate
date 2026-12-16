const fs = require('node:fs');
const path = require('node:path');

function classifyCjPage(url, bodyText = '') {
  const pageUrl = String(url || '').toLowerCase();
  const pageText = String(bodyText || '');

  if (/captcha|verify (?:that )?you are human|one.time passcode|multi.factor|two.factor|verification required/i.test(pageText)) {
    return 'manual_confirmation_required';
  }

  if (
    /signin\.cj\.com|\/(?:login|signin)(?:[/?#]|$)/i.test(pageUrl) ||
    !/members\.cj\.com/i.test(pageUrl) ||
    /authenticationrequired|session expired|sign in to your account|log in to your account/i.test(pageText)
  ) {
    return 'reauth_required';
  }

  return 'authenticated';
}

function resolveCjStateFile({
  rootDir,
  override = process.env.CJ_AUTH_STATE_FILE,
  existsSync = fs.existsSync
}) {
  if (override) return path.resolve(override);

  const artifactsCjPath = path.join(rootDir, 'artifacts_cj', 'cj_auth_state.json');
  if (existsSync(artifactsCjPath)) return artifactsCjPath;

  return path.join(rootDir, 'artifacts_admitad', 'cj_auth_state.json');
}

async function saveCjStorageState(context, stateFile) {
  await fs.promises.mkdir(path.dirname(stateFile), { recursive: true });
  await context.storageState({ path: stateFile });
}

module.exports = {
  classifyCjPage,
  resolveCjStateFile,
  saveCjStorageState
};
