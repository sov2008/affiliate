const fs = require('fs');
const path = require('path');

const rawCookie = process.env.CJ_COOKIE;
if (!rawCookie) {
  throw new Error('CJ_COOKIE must be provided through the environment.');
}

const cookies = rawCookie.split(';').map(part => {
  const eqIdx = part.indexOf('=');
  if (eqIdx < 1) return null;

  return {
    name: part.substring(0, eqIdx).trim(),
    value: part.substring(eqIdx + 1).trim(),
    domain: '.cj.com',
    path: '/',
    httpOnly: false,
    secure: true,
    sameSite: 'Lax'
  };
}).filter(Boolean);

if (!cookies.some(cookie => cookie.name === 'authentication_token')) {
  throw new Error('CJ_COOKIE must include an authentication_token cookie.');
}

const storageState = {
  cookies: [
    ...cookies,
    ...cookies.map(cookie => ({
      ...cookie,
      domain: 'members.cj.com'
    }))
  ],
  origins: [
    {
      origin: 'https://members.cj.com',
      localStorage: [
        { name: 'active_company', value: process.env.CJ_ACTIVE_COMPANY || '8102806' },
        { name: 'nav_active_session', value: 'true' }
      ]
    }
  ]
};

const localOut = path.resolve(__dirname, '../artifacts_admitad/cj_auth_state.json');
fs.writeFileSync(localOut, JSON.stringify(storageState, null, 2), 'utf8');
console.log(`Wrote CJ auth state to ${localOut}`);
