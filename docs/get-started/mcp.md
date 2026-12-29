---
title: Optics MCP server
nav: MCP server
summary: Connect Optics to your coding agent, so it can use your app, write the test and run it.
level: Beginner
time: 5 min
---

Optics has a [Model Context Protocol](https://modelcontextprotocol.io) (MCP) server. It works with Claude Code, Codex, Cursor, VS Code, Claude Desktop and any other agent that supports MCP. Your agent sees the screen, taps and types, and checks the result. Then it writes the steps as an Optics test that you run on every build.

::scene{name="agent" caption="The agent drives the app through Optics tools, reads the project format, and writes the suite files. You run them like any other suite."}

:::tip[Rather let your agent do the setup?]
Paste this into your agent. It installs Optics, connects the server and checks that it works. It asks you to restart it once: then paste the same line again. Claude Desktop cannot run the install commands itself, so follow the steps below for it.

```prompt
Read https://optics-framework.org/agents.md and follow it to set up Optics.
```
:::

## Install the Optics MCP server

You need Python 3.12 or newer and a coding agent that supports MCP.

:::steps
### Install Optics

The installer includes the MCP server. The second command adds the browser driver and downloads Chromium, so you can try Optics on a website first.

:::tabs{group="os"}
::tab[macOS and Linux]
```shell
$ curl -fsSL https://optics-framework.org/install | sh
$ ~/.optics/bin/optics setup --install playwright
```
::tab[Windows]
```powershell
PS> irm https://optics-framework.org/install.ps1 | iex
PS> & "$HOME\.optics\bin\optics.cmd" setup --install playwright
```
::tab[pip]
Run these in the virtual environment that you want to use:

```shell
$ pip install "optics-framework[mcp,playwright]"
$ playwright install chromium
```
:::

### Add Optics to your agent

Always give the full path of `optics`. An agent that starts from a desktop icon does not read your shell's `PATH`, and it does not expand `~` in a configuration file. In the files below, replace `/Users/ana` with your own home folder. On Windows, the path is `C:\\Users\\ana\\.optics\\bin\\optics.cmd`, with two backslashes each time. With pip, run `command -v optics` to see the path.

:::tabs{group="client"}
::tab[Claude Code]
```shell
$ ~/.optics/bin/optics mcp install
```

This connects Optics for all your folders. On Windows, run `& "$HOME\.optics\bin\optics.cmd" mcp install`. With pip, run `optics mcp install`.
::tab[Codex]
```shell
$ codex mcp add optics -- ~/.optics/bin/optics mcp
```

The Codex command line, desktop app and editor extension share this setting. It is in `~/.codex/config.toml`, where you can also add it by hand:

```toml title="~/.codex/config.toml"
[mcp_servers.optics]
command = "/Users/ana/.optics/bin/optics"
args = ["mcp"]
```
::tab[Cursor]
Add this to `~/.cursor/mcp.json`, or to `.cursor/mcp.json` for one project only:

```json title="~/.cursor/mcp.json"
{
  "mcpServers": {
    "optics": { "command": "/Users/ana/.optics/bin/optics", "args": ["mcp"] }
  }
}
```
::tab[VS Code]
Add this to `.vscode/mcp.json` in your project:

```json title=".vscode/mcp.json"
{
  "servers": {
    "optics": { "type": "stdio", "command": "/Users/ana/.optics/bin/optics", "args": ["mcp"] }
  }
}
```
::tab[Claude Desktop]
Open **Settings → Developer → Edit Config** and add this:

```json title="claude_desktop_config.json"
{
  "mcpServers": {
    "optics": { "command": "/Users/ana/.optics/bin/optics", "args": ["mcp"] }
  }
}
```
::tab[Other]
Add a local (`stdio`) server named `optics`. Its command is the full path of `optics` and its only argument is `mcp`. Most agents read this shape:

```json
{
  "mcpServers": {
    "optics": { "command": "/Users/ana/.optics/bin/optics", "args": ["mcp"] }
  }
}
```
:::

If the file already lists other servers, keep them and add only the `optics` entry.

### Restart your agent

An agent loads its MCP servers when a session starts, so start a new session. Quit Claude Desktop completely and open it again. Then look for the Optics tools, such as `start_session`. In Claude Code and Codex, type `/mcp` to see them.

### Ask for your first check

Paste this into your agent:

```prompt
Use the optics tools to open https://example.com, follow "Learn more", and check that the page says "Example Domains".
```

The agent opens a browser, follows the link and tells you what it found. Optics is ready.
:::

## Test your own app

Tell your agent what to check and where the app runs. For example:

```prompt
Use the optics tools to open http://localhost:3000. Check that a shopper can sign in and add trail shoes to the cart. Write it as an Optics suite in ./checkout, then run it.
```

:::cards{cols="3"}
- [Web app](/docs/platforms/web): You are ready. The browser is already installed.
- [Phone app](/docs/guides/ai-agent-phone): Connect an Android phone, iPhone or emulator.
- [Desktop app](/docs/platforms/desktop): Set up macOS, Linux or Windows.
:::

Read [Let your AI agent build tests](/docs/create/agent) for a full session, and for ways to keep the agent on track.

## What your agent can do

| Your agent wants to | Tools |
|---|---|
| Open and close the app | `start_session`, `launch_app`, `terminate_session` |
| See the screen | `observe` |
| Use the app | `tap`, `type_text`, `scroll`, `press_key`, `batch` |
| Check the result | `check` |
| Do anything else Optics can | `run_keyword` |
| Tell the Optics team what went wrong | `send_feedback` |

The [MCP server reference](/docs/reference/mcp#core-tools) describes each tool.

## Update the server

Run `optics upgrade`, then start a new agent session. The server is part of Optics, so there is nothing else to update.

## If the tools do not show up

- **Start a new session.** A session that was open when you added the server does not see it.
- **Check the path.** Run the command from your configuration in a terminal, with `--help` at the end. It must print the help of `optics mcp`.
- **Check for a second entry.** In Claude Code, run `~/.optics/bin/optics mcp install` again. It names any other `optics` entry that wins.

See [Troubleshooting](/docs/reference/mcp#troubleshooting) for problems with a device or a session.
