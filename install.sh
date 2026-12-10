#!/usr/bin/env bash
set -euo pipefail

usage() {
  cat <<'EOF'
Usage: bash install.sh [--release vX.Y.Z | --main] [--apply]
                       [--spring-boot X.Y.Z] [--react X.Y.Z]

Run from the root of the target Git repository. Supply at least one exact
resolved version. By default, preview the rule pack from the latest release.
EOF
}

fail() { printf 'install: %s\n' "$*" >&2; exit 1; }

ref=latest
apply=false
spring_boot=
react=
while (($#)); do
  case "$1" in
    --help|-h) usage; exit 0 ;;
    --release)
      [[ $ref == latest && ${2:-} =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]] ||
        fail 'supply a release tag such as v0.1.0, once, without --main'
      ref=$2; shift ;;
    --main)
      [[ $ref == latest ]] || fail 'choose one source'
      ref=main ;;
    --apply) apply=true ;;
    --spring-boot|--react)
      [[ ${2:-} =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || fail "$1 requires an exact X.Y.Z version"
      if [[ $1 == --spring-boot ]]; then spring_boot=$2; else react=$2; fi
      shift ;;
    *) fail "unknown option: $1" ;;
  esac
  shift
done
[[ -n $spring_boot || -n $react ]] || fail 'supply --spring-boot or --react (see --help)'

for tool in git curl jq tar node; do
  command -v "$tool" >/dev/null || fail "missing dependency: $tool"
done
prefix=$(git rev-parse --show-prefix) || fail 'run from the root of the target Git repository'
[[ -z $prefix && $(git rev-parse --is-inside-work-tree) == true ]] ||
  fail 'run from the root of the target Git repository'

api=https://api.github.com/repos/microsoftnorman/scaled-guardrails
get() { curl --fail --silent --show-error --location "$@"; }
if [[ $ref == latest ]]; then
  ref=$(get "$api/releases/latest" | jq -er '.tag_name') ||
    fail 'could not resolve the latest release; use --main for the development version'
fi
[[ $ref == main || $ref =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]] || fail "unsupported source ref: $ref"
if [[ $ref != main ]]; then
  get "$api/releases/tags/$ref" >/dev/null || fail "no published release for $ref"
fi
sha=$(get "$api/commits/$ref" | jq -er '.sha') || fail "could not resolve $ref"
[[ $sha =~ ^[0-9a-f]{40}$ ]] || fail "unexpected commit SHA for $ref"

tmp=$(mktemp -d)
trap 'rm -r -- "$tmp"' EXIT
archive=$tmp/archive
stage=$tmp/stage
mkdir -p "$archive" "$stage/.github/instructions/org-rules" "$stage/.github/skills"
get "$api/tarball/$sha" -o "$tmp/source.tar.gz" || fail "could not download $ref ($sha)"
tar -xzf "$tmp/source.tar.gz" -C "$archive" --strip-components=1

source_gh=$archive/.github
stage_gh=$stage/.github
rules=instructions/org-rules
entry=.github/copilot-instructions.md

check_path() {
  local path=$1 parent=$1
  while [[ $parent == */* ]]; do
    parent=${parent%/*}
    [[ ! -L $parent && ( ! -e $parent || -d $parent ) ]] || fail "unsafe directory: $parent"
  done
  [[ ! -L $path && ( ! -e $path || -f $path ) ]] || fail "unsafe file: $path"
}

check_path "$entry"
cp "$source_gh/$rules/supremacy.instructions.md" "$stage_gh/$rules/"
cp "$source_gh/copilot-instructions.md" "$stage/$entry"
if [[ -f $entry ]]; then
  if grep -Fqx -f "$source_gh/copilot-instructions.md" "$entry"; then
    cp "$entry" "$stage/$entry"
  else
    printf '\n' >> "$stage/$entry"
    cat "$entry" >> "$stage/$entry"
  fi
fi

[[ -f $archive/scripts/guardrails-sync.mjs ]] ||
  fail "$ref predates the checksum lock used by the sync workflow; choose a newer release or --main"

stage_stack() {
  local stack=$1 version=$2 skill=$3 manifest line folder='' dest
  local stack_source=$source_gh/$rules/$stack
  dest=$stage_gh/$rules/$stack
  for manifest in "$stack_source"/*/manifest.json; do
    line=$(jq -er '.line | strings' "$manifest")
    if [[ $version == "$line" || $version == "$line".* ]]; then
      folder=${manifest%/manifest.json}
      break
    fi
  done
  [[ -n $folder ]] || fail "no rule pack for $stack $version"
  mkdir -p "$dest"
  cp -R "$stack_source/common" "$folder" "$dest/"
  cp -R "$source_gh/skills/$skill" "$stage_gh/skills/"
  jq -n --arg stack "$stack" --arg sha "$sha" --arg folder "${folder##*/}" --arg version "$version" \
    '{stack: $stack, source: $sha, modules: {".": {folder: $folder, resolved: $version}}}' \
    > "$dest/installed.json"
}

if [[ -n $spring_boot ]]; then stage_stack spring-boot "$spring_boot" java-spring-review; fi
if [[ -n $react ]]; then stage_stack react "$react" react-review; fi
node "$archive/scripts/guardrails-sync.mjs" --record --repo "$stage" \
  --entry "$source_gh/copilot-instructions.md"

(cd "$stage" && find .github -type f | LC_ALL=C sort) > "$tmp/files"
for stack in spring-boot react; do
  path=.github/$rules/$stack
  if [[ -d $stage/$path ]]; then
    check_path "$path/installed.json"
    if [[ -d $path ]]; then
      special=$(find "$path" ! -type d ! -type f -print)
      [[ -z $special ]] || fail "unsafe entries in $path"
      if ! diff -qr "$path" "$stage/$path" >/dev/null; then
        fail "existing $stack rule pack differs; use the install prompt to review an update"
      fi
    fi
  fi
done

printf 'Source: %s (%s)\n' "$ref" "$sha"
while IFS= read -r path; do
  check_path "$path"
  if [[ -f $path ]]; then
    if cmp -s "$stage/$path" "$path"; then continue; fi
    [[ $path == "$entry" ]] || fail "existing file differs: $path"
    printf 'Update %s\n' "$path"
  else
    printf 'Add    %s\n' "$path"
  fi
done < "$tmp/files"

if [[ $apply == true ]]; then
  while IFS= read -r path; do
    if cmp -s "$stage/$path" "$path"; then continue; fi
    mkdir -p "${path%/*}"
    cp "$stage/$path" "$path"
  done < "$tmp/files"
  printf 'Install complete. Review the changes in Git.\n'
else
  printf 'Preview only. Rerun with --apply to write the files.\n'
fi
