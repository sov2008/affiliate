console.error(
  'CJ sessions cannot be renewed by editing cookie values. ' +
  'Sign in manually with `node scripts/cj_login_headed.cjs` to save a fresh storageState.'
);
process.exitCode = 1;
