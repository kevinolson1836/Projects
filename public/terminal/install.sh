#!/bin/sh
# Installs or updates K-Square Terminal on macOS and Linux, then fetches the shared settings.
#   curl -fsSL https://www.kevinolson.org/install | sh
# Saved hosts, logs and this computer's own settings are left alone.
set -eu

main() {
  repo=${KSQ_REPO:-kevinolson1836/ksq-terminal}
  base=${KSQ_BASE:-https://github.com/$repo/releases/latest/download}
  settings=${KSQ_SETTINGS:-https://www.kevinolson.org/terminal/settings.json}

  case "$(uname -s)" in
    Darwin) file=ksq-macos-universal.tar.gz; config="$HOME/Library/Application Support/ksq-terminal" ;;
    Linux)
      [ "$(uname -m)" = x86_64 ] || fail "There is no Linux build for $(uname -m) yet."
      file=ksq-linux-x64.AppImage; config="${XDG_CONFIG_HOME:-$HOME/.config}/ksq-terminal" ;;
    *) fail "On Windows, open PowerShell and run: irm https://www.kevinolson.org/install | iex" ;;
  esac
  command -v curl >/dev/null || fail "This needs curl. Install it, then try again."

  tmp=$(mktemp -d)
  trap 'rm -rf "$tmp"' EXIT
  say "Downloading $file"
  curl -fL --progress-bar -o "$tmp/$file" "$base/$file" || fail "Could not download $file. If a new version was just published, its files take about 10 minutes to appear. Try again then."
  curl -fsSL -o "$tmp/SHA256SUMS" "$base/SHA256SUMS" || fail "Could not download the checksums"
  want=$(awk -v f="$file" '$2 == f || $2 == "*" f { print $1 }' "$tmp/SHA256SUMS")
  if command -v sha256sum >/dev/null; then got=$(sha256sum "$tmp/$file" | cut -d' ' -f1); else got=$(shasum -a 256 "$tmp/$file" | cut -d' ' -f1); fi
  [ -n "$want" ] && [ "$want" = "$got" ] || fail "The download doesn't match its checksum, so nothing was installed."

  if [ "$file" = ksq-linux-x64.AppImage ]; then
    bin="$HOME/.local/bin"
    apps="${XDG_DATA_HOME:-$HOME/.local/share}/applications"
    mkdir -p "$bin" "$apps"
    chmod +x "$tmp/$file"
    # Moving a finished file into place works even while the old version is running.
    cp "$tmp/$file" "$bin/.ksq.new"
    mv -f "$bin/.ksq.new" "$bin/ksq"
    printf '[Desktop Entry]\nType=Application\nName=K-Square Terminal\nComment=Local, SSH and serial terminal\nExec="%s"\nIcon=utilities-terminal\nCategories=System;TerminalEmulator;\n' "$bin/ksq" > "$apps/ksq-terminal.desktop"
    start="Run ksq, or find K-Square Terminal in your apps."
    case ":$PATH:" in *":$bin:"*) ;; *) start="Find K-Square Terminal in your apps, or run $bin/ksq" ;; esac
    if ! id -nG | tr ' ' '\n' | grep -qxE 'dialout|uucp'; then
      note="Serial ports need one more step: sudo usermod -aG dialout \$USER, then log out and back in."
    fi
  else
    mkdir -p "$HOME/Applications"
    tar -xzf "$tmp/$file" -C "$tmp"
    [ -d "$tmp/K-Square Terminal.app" ] || fail "The download is missing the app."
    rm -rf "$HOME/Applications/K-Square Terminal.app"
    mv "$tmp/K-Square Terminal.app" "$HOME/Applications/"
    start="Open K-Square Terminal from your home folder's Applications."
  fi

  mkdir -p "$config"
  if curl -fsSL -o "$tmp/shared.json" "$settings"; then
    mv -f "$tmp/shared.json" "$config/shared.json"
    say "Fetched the shared settings. They apply the next time it starts."
  else
    say "Could not fetch the shared settings, so yours stay as they are."
  fi
  say "Installed. $start"
  [ -z "${note:-}" ] || say "$note"
}

say() { printf '%s\n' "$1"; }
fail() { printf '%s\n' "$1" >&2; exit 1; }

# Runs only once the whole script has arrived.
main
