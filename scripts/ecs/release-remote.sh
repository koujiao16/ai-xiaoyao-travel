#!/usr/bin/env bash
# Executed under ecs-user by a systemd transient unit.
set -Eeuo pipefail

root=/srv/xiaoyao
releases=$root/releases
node=/opt/nodejs/current/bin/node
node_bin=/opt/nodejs/current/bin
build_env=/etc/xiaoyao/build.phase2-map.env
runtime_env=/etc/xiaoyao/website.env
live=http://127.0.0.1:8080
unprivileged=xiaoyao-build
candidate_unit=
rollback_to=

fail() { printf 'ERROR: %s\n' "$*" >&2; exit 1; }
stamp() { date -u +'%Y-%m-%dT%H:%M:%SZ'; }
safe_id() { [[ "$1" =~ ^[a-zA-Z0-9][a-zA-Z0-9.-]{0,110}$ ]]; }

valid_release() {
  [[ -d "$1" && "$(dirname "$1")" == "$releases" && ! -L "$1" &&
     -s "$1/.next/BUILD_ID" && -f "$1/node_modules/next/dist/bin/next" ]] &&
    safe_id "$(basename "$1")"
}

log_event() {
  printf '%s\t%s\t%s\t%s\n' "$(stamp)" "$1" "$2" "$3" |
    sudo -n tee -a "$root/deployments.tsv" >/dev/null
}

point_link() {
  local link=$1 target=$2 temp
  temp=$(sudo -n mktemp -d "$root/.switch.XXXXXXXX")
  sudo -n ln -s "$target" "$temp/next"
  sudo -n mv -Tf "$temp/next" "$root/$link"
  sudo -n rmdir "$temp"
}

cleanup() {
  local code=$?
  trap - EXIT
  if [[ -n "$candidate_unit" ]]; then sudo -n systemctl stop "$candidate_unit" || true; fi
  if [[ -n "$rollback_to" ]]; then
    if point_link current "$rollback_to" && sudo -n systemctl restart xiaoyao-web &&
      health "$live" "$rollback_to"; then
      log_event auto-restored "$rollback_to" 'activation failed'
    else
      printf 'Automatic recovery needs attention: %s\n' "$rollback_to" >&2
    fi
  fi
  exit "$code"
}

http() {
  curl -fsS --connect-timeout 4 --max-time 14 "$@"
}

health() {
  local origin=$1 release=$2 slug language dir page location
  page=$(http "$origin/") || return 1
  [[ "$page" == *'Email subscriptions are coming soon.'* ]] || return 1
  page=$(http "$origin/zh") || return 1
  [[ "$page" == *'邮件订阅服务即将开放。'* ]] || return 1
  for language in '' /zh; do
    for slug in shaanxi henan northeast; do
      page=$(http "$origin$language/destinations/$slug") || return 1
      [[ "$page" == *destination-hero* ]] || return 1
    done
  done
  for slug in shaanxi henan northeast; do
    dir=/videos/destinations
    if [[ -f "$release/public$dir/full/$slug.mp4" ]]; then dir=$dir/full; fi
    [[ "$(http -r 0-31 -o /dev/null -w '%{http_code}' "$origin$dir/$slug.mp4")" == 206 ]] || return 1
    [[ "$(http -I -o /dev/null -w '%{content_type}' "$origin$dir/$slug.webp")" == image/webp ]] || return 1
  done
  for page in /admin/login /xingcheng /baojia; do http -o /dev/null "$origin$page" || return 1; done
  location=$(http -o /dev/null -w '%{redirect_url}' "$origin/admin") || return 1
  [[ "$location" == */admin/login* ]]
}

preflight() {
  local release=$1 attempt
  [[ -z "$(ss -H -ltn 'sport = :3101')" ]] || fail 'Candidate port 3101 is already in use.'
  candidate_unit="xiaoyao-release-check-$$"
  sudo -n systemd-run --quiet --collect --unit="$candidate_unit" \
    -p User=xiaoyao-web -p "WorkingDirectory=$release" -p "EnvironmentFile=$runtime_env" \
    -p NoNewPrivileges=yes -p ProtectSystem=strict -p ProtectHome=yes -p PrivateTmp=yes \
    -p "ReadWritePaths=$release/.next/cache/images" -p MemoryMax=1600M -p RuntimeMaxSec=180 \
    /usr/bin/env -u RESEND_API_KEY NEWSLETTER_SIGNUPS_ENABLED=false NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 NODE_OPTIONS=--max-old-space-size=1024 \
    "$node" "$release/node_modules/next/dist/bin/next" start --hostname 127.0.0.1 --port 3101
  for attempt in {1..15}; do
    if http -o /dev/null http://127.0.0.1:3101/ 2>/dev/null; then
      sudo -n systemctl is-active --quiet "$candidate_unit" || fail 'Candidate service is not active.'
      health http://127.0.0.1:3101 "$release" || fail 'Candidate health check failed.'
      sudo -n systemctl stop "$candidate_unit"
      candidate_unit=
      return
    fi
    sleep 1
  done
  fail 'Candidate failed to start on loopback port 3101.'
}

activate() {
  local operation=$1 target=$2 old=$3
  preflight "$target"
  rollback_to=$old
  point_link current "$target"
  sudo -n systemctl restart xiaoyao-web
  health "$live" "$target" || fail 'Live health check failed.'
  sudo -n touch "$target/.xiaoyao-known-good" "$old/.xiaoyao-known-good"
  log_event "$operation" "$target" "$old"
  point_link previous "$old"
  rollback_to=
  printf '%s active; rollback target %s\n' "$target" "$old"
}

show_status() {
  printf 'Current: %s\nPrevious: %s\n' "$(readlink "$root/current")" "$(readlink "$root/previous" || true)"
  for directory in "$releases"/*; do
    valid_release "$directory" || continue
    flag='build present'
    [[ ! -f "$directory/.xiaoyao-known-good" ]] || flag='health verified'
    printf '%s  %s\n' "$(basename "$directory")" "$flag"
  done
  if [[ -r "$root/deployments.tsv" ]]; then tail -n 8 "$root/deployments.tsv"; fi
}

operation=${1:-status}
if [[ "$operation" == status ]]; then show_status; exit; fi
sudo -n true
umask 022
state="$HOME/.local/state/xiaoyao-release"
mkdir -p "$state"
exec 9>"$state/operation.lock"
flock -n 9 || fail 'Another deployment or rollback is running.'
trap cleanup EXIT
if ! sudo -n test -e "$root/deployments.tsv"; then
  sudo -n install -o root -g root -m 0644 /dev/null "$root/deployments.tsv"
fi
old=$(readlink -f "$root/current")
valid_release "$old" || fail 'Current release is not a valid rollback target.'
health "$live" "$old" || fail 'Current preview is unhealthy. Investigate before switching versions.'

case "$operation" in
  deploy)
    upload=$2
    checksum=$3
    release_id=$4
    match_current=${5:-no}
    [[ "$upload" == "$HOME"/.xiaoyao-upload.* && -f "$upload" && ! -L "$upload" ]] || fail 'Invalid upload.'
    [[ "$checksum" =~ ^[a-f0-9]{64}$ ]] && safe_id "$release_id" || fail 'Invalid metadata.'
    release="$releases/$release_id"
    sudo -n test ! -e "$release" || fail 'Release directory already exists.'
    printf '%s  %s\n' "$checksum" "$upload" | sha256sum --check --strict
    if ! id "$unprivileged" >/dev/null 2>&1; then
      sudo -n useradd --system --no-create-home --home-dir /var/cache/xiaoyao-build --shell /usr/sbin/nologin "$unprivileged"
    fi
    sudo -n install -d -o "$unprivileged" -g "$unprivileged" -m 0750 /var/cache/xiaoyao-build
    sudo -n install -d -o "$unprivileged" -g "$unprivileged" -m 0755 "$release"
    sudo -n -u "$unprivileged" tar -xzf - --no-same-owner --no-same-permissions -C "$release" < "$upload"
    rm -f -- "$upload"
    (cd "$release" && sha256sum --quiet --strict -c release-files.sha256)
    if [[ "$match_current" == yes ]]; then
      # next-env.d.ts is rewritten by Next during the build.
      (cd "$old" && awk '$2 != "next-env.d.ts"' "$release/release-files.sha256" |
        sha256sum --quiet --strict -c -)
      echo 'Packaged source and media match the current preview files.'
    fi
    log_event staged "$release" "$checksum"
    sudo -n -H -u "$unprivileged" env "PATH=$node_bin:/usr/bin:/bin" \
      /usr/bin/bash -c 'cd "$1" && npm ci --no-audit --no-fund' bash "$release"
    sudo -n systemd-run --quiet --wait --pipe --collect --unit="xiaoyao-release-build-$$" \
      -p "User=$unprivileged" -p "WorkingDirectory=$release" -p "EnvironmentFile=$build_env" \
      -p MemoryMax=3G -E "PATH=$node_bin:/usr/bin:/bin" -E NEXT_TELEMETRY_DISABLED=1 \
      -E NODE_OPTIONS=--max-old-space-size=2048 -E NEWSLETTER_SIGNUPS_ENABLED=false "$node_bin/npm" run build
    valid_release "$release" || fail 'Invalid build.'
    sudo -n chown -R root:root "$release"
    sudo -n install -d -o xiaoyao-web -g xiaoyao-web -m 0750 "$release/.next/cache/images"
    sudo -n "$node" --env-file="$runtime_env" - "$release" <<'JS'
const fs = require('node:fs');
const path = require('node:path');
const keys = ['SUPABASE_SECRET_KEY', 'AMAP_SECURITY_CODE'].map(key => process.env[key]);
if (keys.some(key => !key)) process.exit(1);
function scan(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) scan(file);
    if (entry.isFile()) {
      const data = fs.readFileSync(file);
      if (keys.some(key => data.includes(key))) process.exit(2);
    }
  }
}
for (const dir of ['public', '.next/static', '.next/server/app']) scan(path.join(process.argv[2], dir));
console.log('Public build artifacts passed credential scan.');
JS
    activate deploy "$release" "$old"
    ;;
  rollback | verify)
    if [[ -n "${2:-}" ]]; then
      safe_id "$2" || fail 'Invalid release identifier.'
      release="$releases/$2"
    else
      [[ "$operation" == rollback ]] || fail 'Specify a release identifier.'
      release=$(readlink -f "$root/previous")
    fi
    valid_release "$release" || fail 'Requested release is not usable.'
    if [[ "$operation" == rollback ]]; then
      [[ "$release" != "$old" ]] || fail 'Requested release is already active.'
      activate rollback "$release" "$old"
    else
      preflight "$release"
      sudo -n touch "$release/.xiaoyao-known-good"
      log_event verify "$release" 'isolated health check'
      printf '%s passed isolated health check.\n' "$release"
    fi
    ;;
  *) fail 'Unknown operation.' ;;
esac
