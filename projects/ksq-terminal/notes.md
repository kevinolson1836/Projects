# K-Square Terminal

## The idea

One terminal app for local shells, SSH and serial connections, to replace my [WezTerm setup](/projects/wezterm-config). I want to run one command on a new computer and have the app and my settings ready to go. It's still in progress, so expect changes.

## Install

Run the same command again to update.

**Windows**, in PowerShell:

```powershell
irm https://www.kevinolson.org/install | iex
```

**macOS and Linux:**

```bash
curl -fsSL https://www.kevinolson.org/install | sh
```

The Linux build is for x86_64 only. The script checks the download against its checksum, then fetches my [shared settings](/terminal/settings.json). Saved hosts, logs and the computer's own settings are left alone.

## What I'm building it to do

- Save SSH hosts with names and groups, and add new ones quickly
- Open a local terminal or a serial connection with a hotkey
- Keep a log of every session
- Color the output with regex rules, so errors, warnings and IP addresses stand out
- Change themes

## Default shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl+L` | Local terminal |
| `Ctrl+S` | Serial connection |
| `Ctrl+N` | New host |
| `Ctrl+Shift+P` | Command palette |
| `Ctrl+Shift+F` | Find |
| `Ctrl+Shift+O` | Open the log |
| `Ctrl+,` | Settings |

Serial connections start at 115200 baud by default.
