# CJ Session Management Documentation

## Overview
This project manages CJ Affiliate session state (`cj_auth_state.json`) using Playwright. A Camoufox executable can be selected explicitly with `CAMOUFOX_EXECUTABLE_PATH`; otherwise the local Chrome channel is used for interactive login.

---

## 1. Local Session Update Script: `scripts/update_cj_session.js`

### Purpose
Launches a visible browser for manual CJ Affiliate login, saves the browser storage state, and optionally uploads it to a remote server via SSH.

### Prerequisites
- Node.js installed
- `.env` file with optional SSH configuration:
  - `SSH_HOST` - Remote server hostname
  - `SSH_USER` - Remote server username
  - `SSH_PASSWORD` or `SSH_ROOT_PASSWORD` - Remote server SSH password, or
  - `SSH_KEY_PATH` / `SSH_PRIVATE_KEY_PATH` - Path to a private key
  - `SSH_REMOTE_DIR` (or `CJ_REMOTE_DIR`) - Remote directory path for upload
- Optional: `CAMOUFOX_EXECUTABLE_PATH` - Camoufox executable used instead of Chrome
- Optional: `CJ_AUTH_STATE_FILE` env var to override default state file path

### How it works
1. Launches a visible browser window (Chrome by default, or Camoufox when `CAMOUFOX_EXECUTABLE_PATH` is set)
2. Navigates to `https://members.cj.com/member/publisher/login.cj`
3. Waits for user to complete login manually:
   - Enter CJ Affiliate credentials
   - Complete 2FA/MFA challenges
   - Solve any CAPTCHA if presented
   - Navigate to the member dashboard
4. Upon successful authentication, saves the full `context.storageState()` to `artifacts_cj/cj_auth_state.json`
5. Optionally uploads the state file to a remote server via SFTP
6. Verifies file size consistency between local and server
7. Takes a confirmation screenshot

### Usage
```bash
node scripts/update_cj_session.js
```

### SSH Configuration (optional)
If `SSH_HOST`, `SSH_USER`, an SSH password or key path, and `SSH_REMOTE_DIR` are configured, the script will:
- Upload `artifacts_cj/cj_auth_state.json` to `${SSH_REMOTE_DIR}/cj_auth_state.json` via SFTP
- Verify the uploaded file size matches the local file
- Log any size mismatches

### Output
- `artifacts_cj/cj_auth_state.json` - Full browser storage state
- `artifacts_cj/01_login_success.png` - Screenshot on success
- `artifacts_cj/01_login_error.png` - Screenshot on error (if applicable)
- Console logs indicating progress and completion

---

## 2. Server-Side Keep-Alive Script: `artifacts_cj/keep_alive.js`

### Purpose
Validates an existing `cj_auth_state.json` on the server, checks if the session is still active, and refreshes the storage state to extend token life.

### Prerequisites
- A valid `cj_auth_state.json` must exist at the resolved session-state path
- Node.js with Playwright installed
- Optional: `CAMOUFOX_EXECUTABLE_PATH` to select a Camoufox executable

### How it works
1. Checks if `artifacts_cj/cj_auth_state.json` exists; exits with error code 1 if not
2. Launches a headless browser and loads the storage state from the JSON file
3. Navigates to `https://members.cj.com/member/publisher/8102806/advertiserSearch.cj`
4. Evaluates the page to determine session status:
   - **Manual confirmation required**: CAPTCHA/MFA detected → exit with code 1, send Telegram alert
   - **Re-authentication required**: Sign-in redirect detected → exit with code 1, send Telegram alert
   - **Session valid**: Page loads successfully with authenticated content → refresh storage state
5. If session is valid, writes fresh `context.storageState()` back to the configured state file

### Usage (cron example)
```bash
# Run every 30 minutes via cron
*/30 * * * * node /path/to/affiliate/artifacts_cj/keep_alive.js >> /var/log/cj_keep_alive.log 2>&1
```

### Exit Codes
- `0` - Session is valid and state refreshed
- `1` - Session expired or requires manual confirmation/re-auth

### Output
- `artifacts_cj/cj_auth_state.json` - Refreshed if session was valid
- Telegram alerts sent for expired sessions

---

## 3. Deployment & Cron Setup

### Local Manual Update
Run the update script whenever you need to refresh your session:
```bash
cd /path/to/affiliate
node scripts/update_cj_session.js
```

### Server Cron Setup (keep_alive.js)
Add a cron job to periodically validate and refresh the session on your production server:

```bash
# Edit crontab
crontab -e

# Add the following line to run every 30 minutes:
*/30 * * * * /usr/local/bin/node /path/to/affiliate/artifacts_cj/keep_alive.js >> /var/log/cj_keep_alive.log 2>&1

# Or with environment variables sourced
*/30 * * * * cd /path/to/affiliate && node artifacts_cj/keep_alive.js >> /var/log/cj_keep_alive.log 2>&1
```

### Environment Setup on Server
Ensure the server has the `.env` file or environment variables available:
- `TELEGRAM_BOT_TOKEN` - For sending alerts
- `ADMIN_CHAT_ID` - Telegram chat ID for alerts
- `SSH_HOST`, `SSH_USER`, `SSH_PASSWORD` or `SSH_ROOT_PASSWORD`, and `SSH_REMOTE_DIR` - If uploading state from the local updater
- `CAMOUFOX_EXECUTABLE_PATH` - Optional Camoufox executable path
- `CJ_AUTH_STATE_FILE` - Optional override path

### Troubleshooting
- **Session expired detected**: Run `update_cj_session.js` manually to re-authenticate
- **SSH upload fails**: Verify `SSH_HOST`, `SSH_USER`, `SSH_ROOT_PASSWORD`, and `SSH_REMOTE_DIR` are correct
- **Telegram alerts not sending**: Check `TELEGRAM_BOT_TOKEN` and `ADMIN_CHAT_ID` configuration
- **State file not found**: Ensure `artifacts_cj/cj_auth_state.json` exists before running keep_alive.js

---

## 4. Session State Lifecycle

```
┌─────────────────────────────────────────────────────────────┐
│  cj_auth_state.json exists?                               │
├─────────────────────────────────────────────────────────────┤
│  No ──────────────────────────────► run update_cj_session.js │
│                                     │ (manual login, save state)│
│                                     ▼                         │
│  Yes ──────────────────────────────► run keep_alive.js      │
│                                     │ (validate + refresh)      │
│                                     ▼                         │
│  Session valid? ──────────────────► Yes: refresh state, exit 0 │
│                                     │                         │
│                                     No: exit 1, send alert   │
│                                             │                 │
│                                             ▼                 │
│                              Run update_cj_session.js manually │
└─────────────────────────────────────────────────────────────┘
```

---

## 5. Technical Details

### Storage State Persistence
The scripts use Playwright's `context.storageState()` for cookies and local storage. It does not persist session storage.

### Error Handling
- **Manual confirmation required** (CAPTCHA/MFA): Script exits with code 1 and sends Telegram alert
- **Session expired**: Script exits with code 1 and sends Telegram alert
- **Network errors**: Script exits with code 1 and sends Telegram alert
- **Success**: Script exits with code 0 and optionally refreshes the state

### Security Notes
- Never commit `.env` files with real credentials to version control
- The `SSH_ROOT_PASSWORD` should be kept secure and rotated regularly
- Telegram bot tokens and chat IDs should be treated as secrets