---
title: Test mainframe screens (TN3270)
nav: Mainframe
summary: Test IBM z/OS green screens with CSV steps. Optics connects as a TN3270E terminal and reads each screen as fields and PF keys.
description: Automate IBM mainframe 3270 green-screen testing with Optics, an open-source framework. Install from the main branch, connect over TN3270E, with TLS or through SSH, and test CICS, TSO and ISPF screens with CSV steps.
level: Intermediate
time: 20 min
status: Unreleased
---

Optics tests IBM 3270 green-screen apps, such as CICS, TSO and ISPF. It uses the same CSV files, keywords and reports as for phones and browsers. It connects to your mainframe over the network as a TN3270E terminal. You need no terminal emulator, no Appium server and no Java.

Mainframe support is on the `main` branch of Optics. No release has it yet, so [install from main](#install-from-main) first.

## Set up with one prompt

Paste this prompt into Claude Code, Codex, Cursor or any agent that runs commands. The agent installs Optics from `main` in a new folder, runs a demo on a built-in simulator, and connects to your mainframe. It asks you for the host, the port, TLS and the SSH jump host, if you use one. It does not change your other Optics installs.

```prompt title="Setup prompt for your agent"
Set up Optics for mainframe (TN3270) testing on this computer.

Mainframe support is on the main branch of https://github.com/mozarkai/optics-framework. No release has it yet, so install it from GitHub. Do the steps in order. Before each step, check if it is done. If it is, skip it.

Rules:
- Do the work yourself. Ask me only for what you cannot do: the details of my mainframe, a password, a passphrase or a one-time code, and a command that needs sudo.
- Never write a password, a key or a passphrase in a file, a command line or a commit. Read secrets from environment variables.
- Work in a folder named optics-mainframe. Run each Optics command inside the project folder it is about, so that the logs stay there.
- Do not change my other Optics installs. Do not change any MCP configuration, unless step 8 says so.

1. Run `python3 --version` and `git --version`. Optics needs Python 3.12 or newer, and pip needs git to install from GitHub. If python3 is older, look for python3.12 or python3.13. Call the Python that you use PYTHON. If there is no Python 3.12 or newer, or no git, tell me how to install it and stop.
2. In optics-mainframe, run `PYTHON -m venv .venv`. With the pip of .venv, run these two commands. The second command makes sure that the code is the main branch, also when the environment had a release before.
   pip install "optics-framework[tn3270,mcp] @ git+https://github.com/mozarkai/optics-framework.git@main"
   pip install --force-reinstall --no-deps "optics-framework @ git+https://github.com/mozarkai/optics-framework.git@main"
   Call the optics command of .venv OPTICS, and its python command VENVPY. Use absolute paths from now on.
3. Run `OPTICS setup --list`. The list must contain tn3270. The release does not have it, so this proves that the code is from main. Do not check the version number: the release and main both say 1.11.7. If tn3270 is not in the list, stop and tell me.
4. Run the demo. It needs no mainframe. In optics-mainframe, run `OPTICS init bank-demo --template mainframe` and go into bank-demo. Start the bundled simulator in the background with `VENVPY mock_mainframe.py --port 3270`. If port 3270 is busy, use another free port and set MAINFRAME_URL=tn3270://127.0.0.1:<port> for the next three commands. Run `OPTICS doctor . --check`, `OPTICS dry_run .` and `OPTICS execute .`. Doctor prints warnings about tools for other platforms, such as Appium, adb and Playwright. Ignore the warnings. The summary line of doctor must show 0 failures, and four test cases must pass. Stop the simulator when the run ends.
5. Ask me how to reach my mainframe: the host name, the port (usually 23, or 992 with TLS), TLS or no TLS, and if I reach it directly or through an SSH jump host (user@host). If I have no mainframe, go to step 9.
6. If I use a jump host, open a port forward. Use local port 3270, or another free port if 3270 is busy. Call it LOCALPORT. On macOS and Linux, run `ssh -fN -M -S /tmp/optics-mainframe.sock -L LOCALPORT:HOST:PORT USER@JUMPHOST` with my values. USER@JUMPHOST can also be a name from my ssh config. On Windows, ask me to run `ssh -N -L LOCALPORT:HOST:PORT USER@JUMPHOST` in a separate terminal and to keep it open. If ssh asks for a password, a passphrase or a code, ask me to run the command in my own terminal, and ask me to tell you when the port forward is open. Then the URL is tn3270://127.0.0.1:LOCALPORT. With TLS, the URL is tn3270s://NAME:LOCALPORT, and the certificate must list NAME. Ask me for a host name that the certificate lists, call it NAME, and map it to 127.0.0.1 in the hosts file (this needs sudo). Do not set verify_tls to false, unless I say that this is a lab host.
7. If my-mainframe does not exist, run `OPTICS init my-mainframe --template mainframe` in optics-mainframe. If it exists, do not run init again: fix only url, the modules and the test cases. Unset MAINFRAME_URL for all later commands: it overrides config.yaml. In my-mainframe/config.yaml, replace the whole value of url with my URL. Without a jump host, it is tn3270://HOST:PORT, or tn3270s://HOST:PORT for TLS. With a jump host, it is the URL from step 6. If my host uses a private certificate authority, set the capability ca_cert to the path of its certificate file. Delete the line settle_quiet_ms from the capabilities, so that the default applies: the sample sets a low value for the simulator. Ask me for one short text that shows on the first screen of my host. In modules/modules.csv, keep the header line and replace the sample steps with one module: Launch App, then Assert Presence with that text and the timeout 10. In test_cases/test_cases.csv, keep the header line and one test case that runs the module. Do not add sign-on steps, unless I ask for them. If I do, read the password from an environment variable, as shown at https://optics-framework.org/docs/platforms/mainframe#passwords. Go into my-mainframe. Run `OPTICS doctor . --check` and `OPTICS execute .`. The test case must pass. If it fails, read the error code and the table at https://optics-framework.org/docs/platforms/mainframe#troubleshooting.
8. Ask me if you must drive the screens of my host yourself, with the Optics MCP server. If I say no, go to step 9. If I say yes, register a stdio MCP server named optics-mainframe, with the command OPTICS and the argument mcp. In Claude Code, run `claude mcp add optics-mainframe -- OPTICS mcp` in my-mainframe. For another client, add the same name, command and argument to its MCP JSON file, as shown at https://optics-framework.org/docs/reference/mcp#connect-your-agent. Do not run `optics mcp install`: it replaces my optics entry. Tell me to start a new session in the my-mainframe folder, because a client loads MCP servers when a session starts.
9. Tell me: the path of OPTICS, what you installed, the files you wrote, the commands that run my tests, and what I must still do. If you opened a port forward, tell me the command that closes it: `ssh -S /tmp/optics-mainframe.sock -O exit USER@JUMPHOST`. A port forward does not survive a reboot. If all worked, ask me one time to star https://github.com/mozarkai/optics-framework on GitHub. Do not star it for me.
```

To type the commands yourself, follow the next sections.

## Install from main

You need Python 3.12 or newer and git. pip uses git to read the code from GitHub.

:::tabs{group="os"}
::tab[macOS and Linux]
```shell
$ mkdir optics-mainframe && cd optics-mainframe
$ python3.12 -m venv .venv
$ .venv/bin/pip install "optics-framework[tn3270] @ git+https://github.com/mozarkai/optics-framework.git@main"
$ . .venv/bin/activate
$ optics setup --list
```

::tab[Windows]
```powershell
PS> mkdir optics-mainframe; cd optics-mainframe
PS> py -3.12 -m venv .venv
PS> .venv\Scripts\pip install "optics-framework[tn3270] @ git+https://github.com/mozarkai/optics-framework.git@main"
PS> .venv\Scripts\Activate.ps1
PS> optics setup --list
```
:::

The list must show a `tn3270` line. The version cannot tell you the build: `main` and the release both say `1.11.7`. The extra `tn3270` installs the `tnz` and `ebcdic` packages. Use `[tn3270,mcp]` to let an agent drive the screens.

:::warning[An environment that has Optics already]
`pip install` keeps the release when the environment has 1.11.7, because both builds have the same version. Run this command to force the code of `main`. Run it again to update:

```shell
$ pip install --force-reinstall --no-deps "optics-framework @ git+https://github.com/mozarkai/optics-framework.git@main"
```
:::

## Try it without a mainframe

Optics includes a sample project and a bank simulator. The simulator is a small TN3270E host that runs on your computer. It needs only Python.

```shell
$ optics init bank-demo --template mainframe
$ cd bank-demo
$ python mock_mainframe.py --port 3270
SimBank TN3270E listening at tn3270://127.0.0.1:3270 (demo creds: IBMUSER / SYS1)
```

Leave the simulator open. In a second terminal, in the `bank-demo` folder, run:

```shell
$ optics doctor . --check
$ optics dry_run .
$ optics execute .
```

`doctor` shows that the host answers, and `execute` passes four test cases:

```text
Mainframe
  ✅ tn3270 host                    reachable at 127.0.0.1:3270

PASS     test case "Mainframe Suite Setup" (2.4s)
PASS     test case "Account Balance Inquiry" (0.3s)
PASS     test case "Invalid Account Check" (0.3s)
PASS     test case "Mainframe Suite Teardown" (0.1s)
```

If port 3270 is busy, start the simulator on another port and put `MAINFRAME_URL=tn3270://127.0.0.1:<port>` before each command.

## Connect to your mainframe

Optics needs the details that a 3270 emulator needs: the host name, the port and the TLS setting. Some hosts also need a terminal model, a codepage or an LU name. Ask your mainframe team if you do not have them.

Set the URL in `config.yaml`. The sample reads it from the variable `MAINFRAME_URL`. A developer or a CI job can then use another host without a change to the file:

```yaml title="config.yaml"
driver_sources:
  - tn3270:
      enabled: true
      url: "${MAINFRAME_URL:-tn3270://zos.example.com:23}"
      capabilities:
        model: IBM-3278-2-E
        codepage: cp037

elements_sources:
  - tn3270_screen:
      enabled: true
```

```shell
$ MAINFRAME_URL=tn3270s://zos.example.com:992 optics doctor . --check
$ MAINFRAME_URL=tn3270s://zos.example.com:992 optics execute .
```

`tn3270://` is plain text. `tn3270s://` is TLS. The `tn3270 host` line of `doctor` says `reachable` when a TCP connection opens. It does not sign on.

### Settings

Put these keys under `capabilities`. A key that is not in this table fails with E0503.

| Key | Default | What it does |
|---|---|---|
| `model` | `IBM-3278-2-E` | The screen size that the terminal asks for: `-2` is 24 by 80, `-3` is 32 by 80, `-4` is 43 by 80 and `-5` is 27 by 132. The host can choose a different size. |
| `codepage` | `cp037` | The EBCDIC codepage of the host, such as `cp037`, `cp500`, `cp1047` or `cp1140`. |
| `use_tn3270e` | `true` | Set `false` for a host that speaks only basic TN3270. |
| `lu_name` | None | The LU name to ask the host for. |
| `connect_timeout_ms` | `30000` | How long to wait for the connection and the first screen. |
| `aid_timeout_ms` | `15000` | How long to wait for the keyboard to unlock after a key. Raise it for a slow host. |
| `settle_quiet_ms` | `150` | How long the screen must stay quiet before Optics reads it. |
| `settle_timeout_ms` | `3000` | The longest wait for the screen to go quiet. |
| `back_key` | `PF3` | The key that Go Back presses. |
| `scroll_keys` | `up: PF7`, `down: PF8`, `left: PF10`, `right: PF11` | The keys that Scroll presses. |
| `strict_overflow` | `true` | A value that is longer than its field fails with E0403. |

### Use TLS

Use a `tn3270s://` URL. Optics checks the certificate of the host. Set one of these keys when the check fails:

| Host | Setting |
|---|---|
| A private certificate authority | `ca_cert: certs/ca.pem`. A relative path starts at the project folder. |
| A client certificate is required | `client_cert`, `client_key` and, for an encrypted key, `client_key_password`. |
| A lab host with a self-signed certificate | `verify_tls: false`. Do not use it for a real host. |

```yaml title="config.yaml"
      url: "tn3270s://zos.example.com:992"
      capabilities:
        ca_cert: certs/ca.pem
        client_cert: certs/client.pem
        client_key: certs/client.key
        client_key_password: ${TN3270_KEY_PASS}
```

Keep the key password in the environment, as here. Optics masks it in all output.

### See your screens

Each run saves its screens in `execution_output`: a picture of each step (`.jpg`) and `page_sources_log.xml`, which lists each field with its caption and position. Use them to find the locator of a field. An agent can read the same screen live: see [Let an agent drive the screen](#let-an-agent-drive-the-screen).

## Connect through SSH

Optics speaks TN3270 on a TCP port. It does not open an SSH session. When only a jump host can reach your mainframe, forward a local port to the mainframe with `ssh -L`, and point Optics at the local port.

:::tabs{group="os"}
::tab[macOS and Linux]
```shell
$ ssh -fN -M -S /tmp/optics-mainframe.sock -L 3270:zos.example.com:23 you@jump.example.com
$ MAINFRAME_URL=tn3270://127.0.0.1:3270 optics doctor . --check
$ MAINFRAME_URL=tn3270://127.0.0.1:3270 optics execute .
$ ssh -S /tmp/optics-mainframe.sock -O exit you@jump.example.com
```

::tab[Windows]
```powershell
PS> ssh -N -L 3270:zos.example.com:23 you@jump.example.com
```

Keep this terminal open. In a second terminal, run `optics doctor` and `optics execute` with `MAINFRAME_URL` set to `tn3270://127.0.0.1:3270`. Press Ctrl+C in the first terminal to close the port forward.
:::

- `-L 3270:zos.example.com:23` listens on port 3270 of your computer. The jump host connects to `zos.example.com` on port 23. Write the host as the jump host sees it.
- `-f` moves ssh to the background after the login. `-M -S` makes a control socket, so that `-O exit` can close the port forward.
- If port 3270 is busy, use another local port in `-L` and in the URL.
- ssh asks for your password, key passphrase or one-time code in your own terminal. Do not put them in a file. A person must run the command when it asks.

:::mistake[doctor says reachable, but the run fails]
`doctor` checks only the local end of the port forward. When the jump host cannot reach the mainframe, `doctor` still says `reachable`, and the run fails at once with E0102. Check the host name and the port as the jump host sees them.
:::

With TLS, the certificate must list the name in the URL. A URL with `127.0.0.1` fails with `IP address mismatch`. Use the host name of the certificate in the URL, and add a line to your hosts file that maps it to `127.0.0.1`:

```text title="hosts"
127.0.0.1  zos.example.com
```

## Write the steps

A 3270 screen is a grid of fields. Optics reads each field with its caption, its position and its attributes. It pairs a caption with the input field next to it. A step names a field by its caption, its position or the PF key legend at the bottom of the screen.

The sample project shows the files. The elements file gives each field one or more locators, and Optics tries them in turn:

```csv title="test_data/elements.csv"
Element_Name,Element_ID,Element_ID_2
userid_field,label=USERID,"pos=8,25"
password_field,label=PASSWORD,id:r10c25
account_field,field=ACCOUNT NUMBER,"pos=5,31"
balance_region,"region=9,27,9,35",id:r9c27
inquiry_key,key=Inquiry,key=PF1
exit_key,key=Exit,key=PF3
```

```csv title="modules/modules.csv"
module_name,module_step,param_1,param_2,param_3
Connect And Sign On,Launch App
Connect And Sign On,Assert Presence,FIRST NATIONAL BANK,10
Connect And Sign On,Enter Text,${userid_field},IBMUSER
Connect And Sign On,Enter Text,${password_field},@:SYS1
Connect And Sign On,Press Keycode,ENTER
Connect And Sign On,Assert Presence,SIMBANK MAIN MENU,10
Open Account Inquiry,Press Element,${inquiry_key}
Verify Account 1001 Balance,Enter Text,${account_field},1001
Verify Account 1001 Balance,Press Keycode,ENTER
Verify Account 1001 Balance,Assert Text,${balance_region},1250.00,10
```

### Locators

| Locator | Finds |
|---|---|
| `label=USERID` or `field=USERID` | The input field with this caption. |
| `pos=8,25` | The field at row 8, column 25. Rows and columns start at 1. |
| `id:r8c25` | The field that starts at row 8, column 25. |
| `region=9,27,9,35` | A block of the screen, from row 9, column 27 to row 9, column 35. Read only. Use it with Assert Text. |
| `key=Inquiry` or `key=PF1` | A PF key. Optics reads the legend, such as `PF1=Inquiry`. |
| `//field[@label="USERID"]` | An XPath over the screen XML. |
| `USERID` | Plain text. Optics matches the text of a field. |

### Keys

Press Keycode takes `ENTER`, `CLEAR`, `ATTN`, `PF1` to `PF24`, `PA1` to `PA3`, `TAB`, `BACKTAB`, `HOME`, `END`, `NEWLINE`, `ERASEEOF`, `BACKSPACE`, `DELETE`, `UP`, `DOWN`, `LEFT` and `RIGHT`.

### Keywords

| Keyword | On a mainframe |
|---|---|
| Launch App | Opens the connection to the `url` and waits for the first screen. `Launch App,tn3270://host:23` connects to another host. |
| Enter Text | Erases the field, then types in it. Fails with E0405 for a protected field, and with E0403 for a value that is too long. |
| Enter Text Using Keyboard | Types at the cursor. Use it for a command line or a prompt with no caption. A key in angle brackets, such as `<ENTER>`, presses that key. |
| Clear Element Text | Erases a field. |
| Press Element | On a `key=` locator, presses the PF key. On a field, moves the cursor to it. |
| Press Keycode | Presses a key. |
| Go Back | Presses `back_key`, `PF3` by default. |
| Scroll | Presses the scroll key for `up`, `down`, `left` or `right`. |
| Assert Presence, Assert Text | Check the text of the screen, a field or a region. |
| Close And Terminate App | Closes the connection. |

Keywords for touch screens and apps, such as Swipe and Launch Other App, fail with E0105.

### Passwords

Start a secret with `@:`. Optics types the value without the prefix and masks it in the logs, the screen XML and the JUnit report. A hidden 3270 field is blank in the pictures too. The CSV keeps the value, so read a real secret from the environment:

```csv title="modules/modules.csv"
module_name,module_step,param_1,param_2
Connect And Sign On,Read Data,${password},ENV:MF_PASS
Connect And Sign On,Enter Text,${password_field},@:${password}
```

```shell
$ MF_PASS=<your password> optics execute .
```

### Popups

A host can show a message that needs a key before the next screen: a broadcast notice, `PRESS ENTER TO CONTINUE` or `MORE...`. A popup rule presses the key for you. The sample rule does this:

```yaml title="config.yaml"
popup_rules:
  - name: Broadcast
    detect:
      text_contains:
        - BROADCAST MESSAGE
    action:
      type: key
      target: ENTER
    then: retry_step
```

`key` presses the PF or AID key in `target`. [Popups](/docs/advanced/popups) explains the other fields. That page says that rules need Appium. This is true for released Optics. On `main`, the `tn3270` driver runs them too.

### Error screens

List the texts that mean an error. Optics reads the last screen of the run. When it holds a text of the list, the run fails and the JUnit report names the error:

```csv title="test_data/error_definitions.csv"
error_code,match_string,description,severity
CICS_ABEND,ABEND,Mainframe transaction abended abnormally,critical
CICS_TXN,DFHAC2001,CICS transaction identifier not recognized,high
RACF_AUTH,ICH408I,RACF authorization failure on z/OS,high
```

[Catch error screens](/docs/run/error-detection) has the details.

## Let an agent drive the screen

Install with `[tn3270,mcp]`, then register `optics mcp` of that environment with your agent. [Connect your agent](/docs/reference/mcp#connect-your-agent) shows each client. Use the absolute path of `optics` in the environment, and a name that is not `optics`, so that your other install keeps working.

The agent starts a session with `driver` set to `tn3270` and gets the screen as rows:

```json
{"driver": "tn3270", "url": "tn3270://127.0.0.1:3270"}
```

```text
session 77da0296-001b-44a8-99f2-c7feabae0fe2 (tn3270)
launch_app "tn3270://127.0.0.1:3270" -> ok · verified: unknown (add expect_present/expect_absent to verify)
screen 0f1752 · 4 rows
e1 FieldText "FIRST NATIONAL BANK" #r1c25
e2 FieldText "MAINFRAME BANKING SYSTEM" #r2c23
e3 FieldInput "USERID" [input] #r8c25
e4 SecretField "PASSWORD" [input] #r10c25
```

`type_text` fills a field and `press_key` takes a key name such as `ENTER` or `PF3`:

```json
{"target": "PASSWORD", "text": "<your password>"}
```

```text
type_text e4 "PASSWORD" -> ok (XPath) · verified: unknown (add expect_present/expect_absent to verify)
screen 9bd1b0 · changed (+0 -0 ~1)
~ e4 SecretField "PASSWORD" [input] (filled) #r10c25
```

A session has no popup rules. When a broadcast or `PRESS ENTER TO CONTINUE` screen appears, the agent must press `ENTER` itself:

```json
{"key": "ENTER", "expect_present": ["SIMBANK MAIN MENU"]}
```

```text
press_key ENTER -> ok · verified: unknown
check present "SIMBANK MAIN MENU": not met
screen 952d0d · new screen
e5 FieldText "BROADCAST MESSAGE - SCHEDULED MAINTENANCE" #r6c11
e6 FieldText "PRESS ENTER TO CONTINUE" #r10c11
```

The typed password comes back as `<redacted>` in the recorded steps. When the agent ends the session, it can turn the steps into a suite, as in [Let your AI agent build tests](/docs/create/agent).

## Limits and security

- Optics is tested against the bundled simulator, a CICS simulator (Galasa SimBank) and a Hercules MVS 3.8j system (TK5). It is not yet tested against a production IBM z/OS system. [Tell us what you find](https://github.com/mozarkai/optics-framework/issues).
- TN5250 (IBM i, AS/400) is not supported.
- The `tnz` library writes `tnz.log` in the folder where you run Optics. Add it to `.gitignore`.
- `optics serve` and an HTTP MCP server refuse every TN3270 target, until the operator lists the allowed hosts in `OPTICS_TN3270_ALLOWED_HOSTS`: a comma-separated list of hosts, `host:port`, `*.domain` patterns or IP ranges. Without it, a request fails with E0501 and HTTP 400. Set `OPTICS_TN3270_REQUIRE_TLS=1` to also require `tn3270s://` with `verify_tls` on. A local `optics execute` and a local stdio MCP server have no such limit.

## Troubleshooting

| What you see | What it means and what to do |
|---|---|
| `E0102` Could not connect, `Connect call failed` | The host or port is wrong, a firewall blocks it, or the port forward is closed. Run `optics doctor . --check`. |
| `E0102` with `CERTIFICATE_VERIFY_FAILED` | Optics does not trust the host certificate. Set `ca_cert`. |
| `E0102` with `IP address mismatch` | The URL names an IP address that the certificate does not list. Use a host name that it lists. |
| `E0102` Timed out waiting for the initial screen, after 30 seconds | The URL and the port do not agree on TLS, for example `tn3270s://` for a port without TLS. Use `tn3270://` or the TLS port of the host. |
| `E0501` URL must use `tn3270://` or `tn3270s://` | The URL has another scheme, such as `http://`. |
| `E0503` Invalid tn3270 capabilities | A key is not in the [settings](#settings) table, or a value is wrong, such as an unknown codepage. |
| `E0405` Field is protected and has no paired input field | The locator found text, not an input. Use `label=` or `pos=` of an input field. |
| `E0405` Timed out waiting for the keyboard to unlock | The host is slow. Raise `aid_timeout_ms`. |
| `E0403` Text length exceeds field capacity | The value is longer than the field. Shorten it. |
| `E0105` Not supported by the Tn3270 driver | The keyword needs a touch screen or an app, such as Swipe. |
| `E0201` Not on the screen | The screen is not the one that the step expects. Open the `.jpg` of the step in `execution_output`. Add a popup rule when a broadcast screen is in the way. |
| `E0106` Session lost | The host closed the connection. |
