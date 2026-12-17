#!/usr/bin/env bash
set -euo pipefail

APP_ROOT="/var/www/affiliate"
RELEASES_DIR="${APP_ROOT}/releases"
CURRENT_LINK="${APP_ROOT}/current"
SSR_LINK="/var/www/promoradar.store/ssr"
PM2_APP="promoradar-ssr"
BRANCH="promoradar-portal"
TIMESTAMP="$(date -u +%Y%m%d%H%M%S)"
RELEASE_DIR="${RELEASES_DIR}/${TIMESTAMP}"
BUILD_DIR="${RELEASE_DIR}/deals-portal"
PORT="${PORT:-4321}"

echo "==> [1/6] Checking git status & pulling ${BRANCH}..."
cd "${APP_ROOT}"
if ! git diff --quiet || ! git diff --cached --quiet; then
  echo "ERROR: Uncommitted local changes in ${APP_ROOT}. Aborting."
  exit 1
fi

LOCK_BEFORE="$(sha256sum "${APP_ROOT}/deals-portal/package-lock.json" 2>/dev/null | awk '{print $1}' || true)"
git pull --ff-only origin "${BRANCH}"
LOCK_AFTER="$(sha256sum "${APP_ROOT}/deals-portal/package-lock.json" 2>/dev/null | awk '{print $1}' || true)"

if [ "${LOCK_BEFORE}" != "${LOCK_AFTER}" ]; then
  echo "==> package-lock.json changed, running npm ci..."
  (cd "${APP_ROOT}/deals-portal" && nice -n 19 ionice -c3 npm ci --prefer-offline)
fi

echo "==> [2/6] Preparing isolated release directory: ${RELEASE_DIR}..."
mkdir -p "${BUILD_DIR}" "${RELEASE_DIR}/scripts"
rsync -a --exclude='dist' --exclude='.astro' --exclude='node_modules' --exclude='*.sqlite*' \
  "${APP_ROOT}/deals-portal/" "${BUILD_DIR}/"
rsync -a --exclude='node_modules' "${APP_ROOT}/scripts/" "${RELEASE_DIR}/scripts/"

ln -sfn "${APP_ROOT}/deals-portal/node_modules" "${BUILD_DIR}/node_modules"
[ -f "${APP_ROOT}/.env" ] && ln -sfn "${APP_ROOT}/.env" "${RELEASE_DIR}/.env"
[ -f "${APP_ROOT}/deals-portal/.env" ] && ln -sfn "${APP_ROOT}/deals-portal/.env" "${BUILD_DIR}/.env"

echo "==> [3/6] Building deals-portal with low priority & memory limit..."
cd "${BUILD_DIR}"
if ! NODE_OPTIONS="--max-old-space-size=2048" nice -n 19 ionice -c3 npm run build || [ ! -f "${BUILD_DIR}/dist/server/entry.mjs" ]; then
  echo "ERROR: Build failed or entry.mjs missing. Cleaning up ${RELEASE_DIR}..."
  rm -rf "${RELEASE_DIR}"
  exit 1
fi

echo "==> [4/6] Switching atomic symlinks..."
PREV_TARGET=""
[ -L "${CURRENT_LINK}" ] && PREV_TARGET="$(readlink -f "${CURRENT_LINK}")"

FIRST_MIGRATION=0
if [ -d "${SSR_LINK}" ] && [ ! -L "${SSR_LINK}" ]; then
  rm -rf "${SSR_LINK}.bak"
  mv "${SSR_LINK}" "${SSR_LINK}.bak"
  FIRST_MIGRATION=1
fi

ln -sfn "${BUILD_DIR}" "${CURRENT_LINK}"
ln -sfn "${CURRENT_LINK}/dist" "${SSR_LINK}"

echo "==> [5/6] Reloading PM2 process: ${PM2_APP}..."
pm2 restart "${PM2_APP}" --update-env

echo "==> [6/6] Running health-check (up to 12s)..."
HEALTHY=0
for i in 1 2 3 4 5 6; do
  if curl -fsS "http://127.0.0.1:${PORT}/" > /dev/null && \
     curl -fsS "http://127.0.0.1:${PORT}/stores/aliexpress/" > /dev/null; then
    HEALTHY=1
    break
  fi
  sleep 2
done

if [ "${HEALTHY}" -ne 1 ]; then
  echo "ERROR: Health-check failed! Rolling back..."
  if [ -n "${PREV_TARGET}" ] && [ -d "${PREV_TARGET}" ]; then
    ln -sfn "${PREV_TARGET}" "${CURRENT_LINK}"
    pm2 restart "${PM2_APP}" --update-env
    echo "Rolled back to ${PREV_TARGET}."
  elif [ "${FIRST_MIGRATION}" -eq 1 ] && [ -d "${SSR_LINK}.bak" ]; then
    rm -f "${SSR_LINK}" "${CURRENT_LINK}"
    mv "${SSR_LINK}.bak" "${SSR_LINK}"
    pm2 restart "${PM2_APP}" --update-env
    echo "Rolled back to original ${SSR_LINK}.bak."
  fi
  rm -rf "${RELEASE_DIR}"
  exit 1
fi

echo "==> Cleaning up old releases (keeping last 3)..."
cd "${RELEASES_DIR}"
ls -1dt */ 2>/dev/null | tail -n +4 | xargs -r rm -rf

echo "✅ Atomic deploy succeeded: ${TIMESTAMP}"
