#!/usr/bin/env bash
set -euo pipefail

script_dir=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
cd "$script_dir/.."
host=${XIAOYAO_ECS_HOST:-ecs-user@47.76.160.244}
key=${XIAOYAO_ECS_SSH_KEY:-"$HOME/Desktop/_xiaoyao-website-hk-02.pem"}
ssh_args=(-o BatchMode=yes -o StrictHostKeyChecking=yes -o ConnectTimeout=8
          -o ServerAliveInterval=20 -o ServerAliveCountMax=3 -o IdentitiesOnly=yes -i "$key")
runner="$script_dir/ecs/release-remote.sh"

usage() {
  cat <<'EOF'
Usage:
  bash scripts/ecs-release.sh deploy REF [--overlay FILE] [--match-current]
  bash scripts/ecs-release.sh deploy REF --resume-upload REMOTE_FILE --package LOCAL_FILE [--match-current]
  bash scripts/ecs-release.sh rollback [RELEASE_ID]
  bash scripts/ecs-release.sh verify RELEASE_ID
  bash scripts/ecs-release.sh status

deploy exports only the selected Git revision, plus explicitly listed overlays.
--match-current checks every packaged source and media file against the live preview.
rollback defaults to the recorded previous release.
verify runs an isolated check without switching the preview.
EOF
}

operation=${1:-}
[[ "$operation" != -h && "$operation" != --help && -n "$operation" ]] || { usage; exit 0; }
shift
case "$operation" in
  deploy)
    ref=${1:-}
    [[ -n "$ref" ]] || { usage >&2; exit 2; }
    shift
    overlay=
    match=no
    resume_upload=
    resume_package=
    while (( $# )); do
      case "$1" in
        --overlay) [[ $# -ge 2 && -f "$2" ]] || exit 2; overlay=$2; shift 2 ;;
        --match-current) match=yes; shift ;;
        --resume-upload) [[ $# -ge 2 ]] || exit 2; resume_upload=$2; shift 2 ;;
        --package) [[ $# -ge 2 && -f "$2" ]] || exit 2; resume_package=$2; shift 2 ;;
        *) usage >&2; exit 2 ;;
      esac
    done
    [[ -z "$resume_upload" && -z "$resume_package" ||
       -n "$resume_upload" && -n "$resume_package" && -z "$overlay" ]] || exit 2
    commit=$(git rev-parse --verify --end-of-options "$ref^{commit}")
    ;;
  rollback | verify)
    [[ $# -le 1 && ( "$operation" != verify || $# -eq 1 ) ]] || { usage >&2; exit 2; }
    if (( $# )); then [[ "$1" =~ ^[a-zA-Z0-9][a-zA-Z0-9.-]{0,110}$ ]] || exit 2; fi
    ;;
  status) [[ $# -eq 0 ]] || exit 2 ;;
  *) usage >&2; exit 2 ;;
esac

test -r "$key"
ssh "${ssh_args[@]}" "$host" 'sudo -n true && test -L /srv/xiaoyao/current'
if [[ "$operation" == status ]]; then
  ssh "${ssh_args[@]}" "$host" 'bash -s -- status' < "$runner"
  exit
fi

suffix="$(date -u +%Y%m%dT%H%M%SZ)-$$"
if [[ "$operation" == deploy ]]; then
  umask 077
  changes=$(git status --porcelain | wc -l | tr -d ' ')
  printf 'Git ref %s → %s. Worktree status entries: %s.\n' "$ref" "$commit" "$changes"
  if [[ -n "$overlay" ]]; then printf 'Explicit overlays: %s\n' "$overlay"; fi
  if [[ -n "$resume_upload" ]]; then
    package=$resume_package
    remote_upload=$resume_upload
    release_id=$(basename "$package" .tar.gz)
    [[ "$release_id" =~ ^[0-9]{8}T[0-9]{6}Z-[0-9]+-[a-f0-9]{12}$ && "$release_id" == *"-${commit:0:12}" ]]
    tar -xOzf "$package" release-manifest.json | python3 -c '
import json, sys
if json.load(sys.stdin)["base_commit"] != sys.argv[1]:
    raise SystemExit("Package ref does not match the selected revision")
' "$commit"
    printf 'Resuming staged release: %s\n' "$release_id"
  else
    release_id="$suffix-${commit:0:12}"
    mkdir -p tmp/ecs-releases
    package="tmp/ecs-releases/$release_id.tar.gz"
    package_args=("$commit" "$package.partial")
    if [[ -n "$overlay" ]]; then package_args+=(--overlay "$overlay"); fi
    python3 "$script_dir/ecs/package-release.py" "${package_args[@]}"
    mv -- "$package.partial" "$package"
    printf 'Local release package: %s\n' "$package"
    remote_upload=$(ssh "${ssh_args[@]}" "$host" \
      'umask 077; file=$(mktemp "$HOME/.xiaoyao-upload.XXXXXXXX"); cat > "$file" && printf "%s\n" "$file"' < "$package")
  fi
  checksum=$(shasum -a 256 "$package" | awk '{print $1}')
  printf '%s  %s\n' "$checksum" "$(basename "$package")" > "$package.sha256"
  [[ "$remote_upload" =~ ^/home/[a-zA-Z0-9_-]+/\.xiaoyao-upload\.[a-zA-Z0-9]+$ ]]
  set -- "$remote_upload" "$checksum" "$release_id" "$match"
fi

unit="xiaoyao-ecs-$suffix"
launcher='
umask 077
unit=$1
shift
script=$(mktemp "$HOME/.xiaoyao-runner.XXXXXXXX") || exit 1
cat > "$script" || exit 1
sudo -n systemd-run --quiet --wait --collect --unit="$unit" -p User=ecs-user /usr/bin/bash "$script" "$@"
result=$?
sudo -n journalctl --no-pager -o cat -u "$unit" _TRANSPORT=stdout -n 45 | cut -c1-400
rm -f -- "$script"
exit "$result"'
# Quote each positional argument for the remote shell. The runner remains data on stdin.
remote=$(python3 -c 'import shlex,sys;print(shlex.join(sys.argv[1:]))' \
  bash -c "$launcher" bash "$unit" "$operation" "$@")
ssh "${ssh_args[@]}" "$host" "$remote" < "$runner"
