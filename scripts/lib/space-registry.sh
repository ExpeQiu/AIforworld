#!/usr/bin/env bash
# 知识空间登记表：抽出站点 id/dir/port/local_url/start/stop/verify
# 由 bin/space source。日志走 stderr。

if [[ -z "${SPACE_ROOT:-}" ]]; then
  SPACE_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
fi

SPACE_REGISTRY_PY="${SPACE_ROOT}/scripts/lib/space-registry.py"

space_yml() {
  echo "${KNOWLEDGE_SPACE_PATH:-${SPACE_ROOT}/architecture/knowledge-space.yml}"
}

space_reg() {
  python3 "$SPACE_REGISTRY_PY" --yml "$(space_yml)" --root "$SPACE_ROOT" "$@"
}

space_log() {
  local msg="$*"
  if [[ "${SPACE_QUIET:-0}" == "1" ]]; then
    if [[ -n "${SPACE_LOG_FILE:-}" ]]; then
      echo "[space] ${msg}" >>"$SPACE_LOG_FILE"
    fi
    return 0
  fi
  echo "[space] ${msg}" >&2
  if [[ -n "${SPACE_LOG_FILE:-}" ]]; then
    echo "[space] ${msg}" >>"$SPACE_LOG_FILE"
  fi
}

space_debug() {
  if [[ "${SPACE_VERBOSE:-0}" == "1" ]]; then
    space_log "debug $*"
  fi
}
