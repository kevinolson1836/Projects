# K-Square Terminal

## The idea

One terminal app for local shells, SSH, serial and telnet connections, to replace my [WezTerm setup](/projects/wezterm-config). I want to run one command on a new computer and have the app and my settings ready to go. It also has tools for the Siemens PXC field panels I work on. It's still in progress, so expect changes. The code is on [GitHub](https://github.com/kevinolson1836/ksq-terminal).

## Install

Run the same command again to update. Close the app first.

**Windows**, in PowerShell:

```powershell
irm https://www.kevinolson.org/install | iex
```

**macOS and Linux:**

```bash
curl -fsSL https://www.kevinolson.org/install | sh
```

The Linux build is for x86_64 only. The script checks the download against its checksum, then fetches my [shared settings](/terminal/settings.json). Saved hosts, logs, checkouts, notes and the computer's own settings are left alone.

## What it does

- Saves SSH, serial and telnet hosts with names and groups, and adds new ones quickly
- Opens a local terminal or a serial connection with a hotkey
- Shows up to four terminals side by side, with dividers I can drag
- Sets up SSH keys from a host's settings, so I don't have to type the password again
- Keeps a log of every session, and opens a host's old logs with a right-click
- Colors the output with regex rules, so errors, warnings and IP addresses stand out
- Changes themes, including Monokai

## Field panel tools

These work with Siemens PXC panels, over serial or telnet. They open with **Panel tools** at the top right.

**The app never types to a panel by itself.** The tools only read what the panel prints, and only my own typing is sent. The one exception is a Claude Code link for testing, which is off by default and only reaches the tabs I turn it on for.

- **Overrides** lists every point I've commanded, and reminds me to release them before I disconnect
- **Watch** shows the panel's own point monitor with live values and graphs. Hovering over a graph shows the exact value and time
- **Checkout** works down a list of points and marks each one pass or fail with its value. It saves as I go and exports to Excel
- **Panel** collects the panel's own reports, like its IP, MAC address, firmware and FLN settings, for the same Excel file
- **Notes** keeps quick notes between sessions, with the ones from the current panel first
- **Find speed** steps through the common baud rates as I press Enter, until the output is readable

Status codes are colored too, so a point in alarm or failed shows in red.

## Default shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl+L` | Local terminal |
| `Ctrl+S` | Serial connection |
| `Ctrl+N` | New host |
| `Ctrl+Shift+P` | Command palette |
| `Ctrl+Shift+S` | Split side by side |
| `Ctrl+Shift+X` | Take a terminal out of the split |
| `Ctrl+Shift+E` | Panel tools |
| `Ctrl+Shift+U` | Find the baud rate |
| `Ctrl+Shift+F` | Find |
| `Ctrl+Shift+O` | Open the log |
| `Ctrl+,` | Settings |

Serial connections start at 115200 baud by default.
