#!/usr/bin/env bash
set -euo pipefail

APP_ROOT="/var/www/affiliate"
RELEASES_DIR="${APP_ROOT}/releases"
SHARED_DIR="${APP_ROOT}/shared"
PREV_FILE="${SHARED_DIR}/PREVIOUS_RELEASE"
SSR_LINK="/var/www/promoradar.store/ssr"
PM2_APP="promoradar-ssr"
PORT="${PORT:-4322}"

MODE="artifact"
ARTIFACT_PATH=""
SHA="manual"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --from-artifact)
      MODE="artifact"
      ARTIFACT_PATH="${2:-}"
      shift 2
      ;;
    --sha)
      SHA="${2:-manual}"
      shift 2
      ;;
    --rollback)
      MODE="rollback"
      shift
      ;;
    *)
      shift
      ;;
  esac
done

mkdir -p "${RELEASES_DIR}" "${SHARED_DIR}"

if [[ "${MODE}" == "rollback" ]]; then
  if [[ ! -f "${PREV_FILE}" ]]; then
    echo "ERROR: ${PREV_FILE} not found."
    exit 1
  fi
  PREV_TARGET="$(cat "${PREV_FILE}")"
  if [[ ! -f "${PREV_TARGET}/server/entry.mjs" ]]; then
    echo "ERROR: Previous release invalid: ${PREV_TARGET}"
    exit 1
  fi
  ln -sfn "${PREV_TARGET}" "${SSR_LINK}"
  HOST=127.0.0.1 PORT="${PORT}" pm2 reload "${PM2_APP}" --update-env
  sleep 2
  CODE=$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:${PORT}/api/ops-dashboard.json" || true)
  echo "Rollback to ${PREV_TARGET} complete (ops-dashboard HTTP=${CODE})."
  exit 0
fi

if [[ -z "${ARTIFACT_PATH}" || ! -f "${ARTIFACT_PATH}" ]]; then
  echo "ERROR: Artifact not found: ${ARTIFACT_PATH}"
  exit 1
fi

SHORT_SHA="${SHA:0:8}"
UTC_TS="$(date -u +%Y%m%d%H%M%S)"
RELEASE_DIR="${RELEASES_DIR}/rel_${UTC_TS}_${SHORT_SHA}"
mkdir -p "${RELEASE_DIR}"

echo "==> Extracting artifact into ${RELEASE_DIR}..."
tar -xzf "${ARTIFACT_PATH}" -C "${RELEASE_DIR}" --strip-components=1

if [[ ! -f "${RELEASE_DIR}/server/entry.mjs" ]]; then
  echo "ERROR: server/entry.mjs missing in ${RELEASE_DIR}"
  rm -rf "${RELEASE_DIR}"
  exit 1
fi

if [[ -L "${SSR_LINK}" ]]; then
  readlink -f "${SSR_LINK}" > "${PREV_FILE}"
elif [[ -d "${SSR_LINK}" ]]; then
  echo "${SSR_LINK}" > "${PREV_FILE}"
fi

ln -sfn "${RELEASE_DIR}" "${SSR_LINK}"
rm -f "${ARTIFACT_PATH}"

if pm2 describe "${PM2_APP}" >/dev/null 2>&1; then
  HOST=127.0.0.1 PORT="${PORT}" pm2 reload "${PM2_APP}" --update-env
else
  HOST=127.0.0.1 PORT="${PORT}" pm2 start "${SSR_LINK}/server/entry.mjs" --name "${PM2_APP}" --cwd "${SSR_LINK}" --node-args="--env-file=${APP_ROOT}/.env"
fi
pm2 save

echo "==> Cleaning up old releases (keeping last 5)..."
cd "${RELEASES_DIR}"
ls -1dt rel_* 2>/dev/null | tail -n +6 | xargs -r rm -rf

echo "✅ Deployed release: ${RELEASE_DIR}"
