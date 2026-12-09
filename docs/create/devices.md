---
title: Use several devices in one test
nav: Several devices
summary: One test case drives several phones, browsers or TVs in turn. Each step names its device, and the devices share the values they read.
description: Test apps with two sides, such as a rider and a driver, a buyer and a seller, or a phone and a TV, in one Optics test case. Name the devices in config.yaml, say which device runs each step, and pass values from one device to another.
level: Intermediate
time: 15 min
status: Unreleased
---

Some flows need more than one device. A rider books a ride on one phone and a driver accepts it on another. A buyer pays in a browser and the seller sees the order on a tablet. A phone casts to a TV. With Optics, one test case drives all of them, in one run and one report.

Multi-device runs are on the `main` branch of Optics. No release has them yet, so [install from main](#install-from-main) first.

::scene{name="devices" caption="One test case, two phones. Each row of test_cases.csv names the device that runs it. Ava reads the name of a shoe, and Ben's phone types it, because the devices share one store of values."}

## Set up with one prompt

Paste this prompt into Claude Code, Codex, Cursor or any agent that runs commands. The agent reads this page as Markdown, installs Optics from `main` in a new folder, runs a demo with two browsers, and then writes a `devices` block for your own devices.

```prompt title="Setup prompt for your agent"
Read https://optics-framework.org/docs/create/devices.md and follow its "Steps for an agent" section to set up Optics for tests that use several devices on this computer.
```

:::details[Steps for an agent]
Do the steps in order. Before each step, check if it is done. If it is, skip it.

Rules:

- Do the work yourself. Ask the person only for what you cannot do: which devices to use, the app, credentials, and a command that needs `sudo`.
- Never write a password or a key in a file, a command line or a commit. Read secrets from environment variables.
- Work in a folder named `optics-devices`. Do not change other Optics installs or any MCP configuration.

1. Run `python3 --version` and `git --version`. Optics needs Python 3.12 or newer, and pip needs git. Call the Python that you use PYTHON. If one is missing, tell the person how to install it, and stop.
2. In `optics-devices`, run `PYTHON -m venv .venv`. Follow [Install from main](#install-from-main) with the pip of `.venv`. If `.venv` had Optics before, also run the force-reinstall command with that pip. pip clones the repository first, which can take a few minutes; do not add `-q`, so that you see its progress. `playwright install` puts Chromium in the cache folder of Playwright, outside `optics-devices`. Call the `optics` command of `.venv` OPTICS. Use absolute paths from now on.
3. Run `OPTICS execute --help`. The output must show `--on`. The release does not have it, so this proves that the code is from `main`. If `--on` is missing, stop and tell the person.
4. In `optics-devices`, follow [Try it with two browsers](#try-it-with-two-browsers). In `demo/config.yaml`, set `headless: true` for both devices if the computer has no display. The test case must pass.
5. Ask the person which devices the test needs (phones, browsers, TVs), a short name for each, and the app. If the person has no devices yet, go to step 8.
6. Run `OPTICS init my-devices` in `optics-devices`. Ignore the next steps that `init` prints. Replace `my-devices/config.yaml` with a config like the one in [Name your devices](#name-your-devices): the element sources of the driver turned on, and a `devices` block with one entry for each device, each with its own driver. For phones, take the `udid` of each from `adb devices` or `xcrun simctl list devices booted`. Run `OPTICS doctor my-devices`: each device must have its own rows with no failure.
7. Write one module that opens the app and asserts a short text of its first screen, and one test case that runs it on each device, as [Say where each step runs](#say-where-each-step-runs) shows. Run `OPTICS dry_run my-devices`, then `OPTICS execute my-devices`. The test case must pass. If it fails, read [Troubleshooting](#troubleshooting).
8. Tell the person the path of OPTICS, the files you wrote and the commands that run the tests.
:::

To type the commands yourself, follow the next sections.

## Install from main

You need Python 3.12 or newer and git.

:::tabs{group="os"}
::tab[macOS and Linux]
```shell
$ mkdir optics-devices && cd optics-devices
$ python3.12 -m venv .venv
$ .venv/bin/pip install "optics-framework[playwright] @ git+https://github.com/mozarkai/optics-framework.git@main"
$ .venv/bin/python -m playwright install chromium
$ . .venv/bin/activate
$ optics execute --help | grep -- --on
```

::tab[Windows]
```powershell
PS> mkdir optics-devices; cd optics-devices
PS> py -3.12 -m venv .venv
PS> .venv\Scripts\pip install "optics-framework[playwright] @ git+https://github.com/mozarkai/optics-framework.git@main"
PS> .venv\Scripts\python -m playwright install chromium
PS> .venv\Scripts\Activate.ps1
PS> optics execute --help | Select-String -Pattern '--on'
```
:::

The help must show `--on`. The version cannot tell you the build: `main` and the release both say `1.11.7`. Add the extras of your other devices, such as `[playwright,appium]`.

:::warning[An environment that has Optics already]
`pip install` keeps the release when the environment has 1.11.7, because both builds have the same version. Run this command to force the code of `main`. Run it again to update:

```shell
$ pip install --force-reinstall --no-deps "optics-framework @ git+https://github.com/mozarkai/optics-framework.git@main"
```
:::

## Try it with two browsers

The `two_browsers` sample needs no phone. Two Chromium windows search Wikipedia. The first reads the title of its article, and the second searches for that title.

```shell
$ optics init demo --template two_browsers
$ optics execute demo --output plain
```

Each line names the device that ran it:

```text
RUNNING  test case "Two Readers Share An Article"
RUNNING    module "Search My Topic" on first
PASS       module "Search My Topic" on first (1.8s)
RUNNING    module "Search My Topic" on second
PASS       module "Search My Topic" on second (1.9s)
RUNNING    module "Remember The Article" on first
PASS       module "Remember The Article" on first (0.1s)
RUNNING    module "Search The Remembered Article" on second
PASS       module "Search The Remembered Article" on second (1.5s)
PASS     test case "Two Readers Share An Article" (5.2s)
```

Each plain line also starts with the time, and the plain lines also show each keyword. They are left out here.

## Name your devices

Add a `devices` block to `config.yaml`. Each key is a name that you choose, such as `ava` and `ben`, or `rider` and `driver`. Each entry has its own driver and, if you need them, its own values.

The examples on this page use [Birch](/birch/), a demo shop. Ava and Ben use it in two browsers that look like a Pixel 7 and an iPhone 15, so you can run the examples with no phone. The full project is [`birch-devices`](https://github.com/mozarkai/optics-framework-org/tree/main/site/birch-devices). The [devices playground](/playground/devices) replays a real run of it, step by step, with the screen of each device.

:::tabs{group="devices"}
::tab[Two browsers]
```yaml title="config.yaml"
elements_sources:
  - playwright_find_element: {enabled: true}
  - playwright_page_source: {enabled: true}
  - playwright_screenshot: {enabled: true}
devices:
  ava:
    driver_sources:
      - playwright:
          enabled: true
          capabilities: {browser: chromium, headless: true, device: "Pixel 7"}
    values:
      email: ava@birch.shop
  ben:
    driver_sources:
      - playwright:
          enabled: true
          capabilities: {browser: chromium, headless: true, device: "iPhone 15"}
    values:
      email: ben@birch.shop
```

::tab[Two phones]
The same block for your own app on an Android emulator and an iPhone simulator:

```yaml title="config.yaml"
elements_sources:
  - appium_find_element: {enabled: true}
  - appium_page_source: {enabled: true}
  - appium_screenshot: {enabled: true}
devices:
  ava:
    driver_sources:
      - appium:
          enabled: true
          url: "http://127.0.0.1:4723"
          capabilities:
            platformName: Android
            automationName: UiAutomator2
            udid: emulator-5554
            appPackage: com.birch.shop
            appActivity: .MainActivity
    values:
      email: ava@birch.shop
  ben:
    driver_sources:
      - appium:
          enabled: true
          url: "http://127.0.0.1:4723"
          capabilities:
            platformName: iOS
            automationName: XCUITest
            udid: "<udid of the simulator>"
            bundleId: com.birch.shop
    values:
      email: ben@birch.shop
```

Take each `udid` from `adb devices` or `xcrun simctl list devices booted`.
:::

- **Names** start with a letter or a digit and hold letters, digits, `-` and `_`. Two names cannot differ only by case or by a `-`, because the names go into file names.
- **Drivers**: each device needs its own enabled driver. Do not enable a driver at the top level of a file that has a `devices` block.
- **Shared settings**: `elements_sources`, `text_detection`, `image_detection`, `llm_models` and `permissions` at the top level are for every device. A device can set its own. A device does not get the element sources of a driver that it does not use, so one list can serve a phone and a browser.
- **Values** are text that only this device reads as `${name}`. Write a number in quotes, such as `"0123"`, because YAML reads `0123` as the number 83.
- **Own hardware**: two devices cannot use the same phone, dongle or camera. Give each its own `udid` (Appium), `serial` or `port` (BLE), `serial` (`usb_screenshot`), or `camera_index` or `url` (`camera_screenshot`). An Appium device can leave out its `udid`: then its server or device farm picks the phone.

Devices can mix platforms: a phone and a browser, a phone and a TV, or a browser and a [mainframe](/docs/platforms/mainframe) terminal.

## Say where each step runs

Add a `device` column to `test_cases.csv`. Each row names the device that runs that module:

```csv title="test_cases/test_cases.csv"
test_case,test_step,device
Ava shares a shoe with Ben,Open Birch,ava
Ava shares a shoe with Ben,Open Birch,ben
Ava shares a shoe with Ben,Sign In,ava
Ava shares a shoe with Ben,Sign In,ben
Ava shares a shoe with Ben,Pick A Shoe,ava
Ava shares a shoe with Ben,Find The Same Shoe,ben
```

In a YAML test case, write the step and its device as a pair:

```yaml title="test_cases/test_cases.yaml"
Test Cases:
  - Ava shares a shoe with Ben:
      - Open Birch: ava
      - Open Birch: ben
      - Sign In: ava
      - Sign In: ben
      - Pick A Shoe: ava
      - Find The Same Shoe: ben
```

The modules do not change. One module runs on any device, so `Sign In` signs Ava in on her phone and Ben in on his. Optics opens every device before the first step, and the devices take turns: a device waits while another runs its steps.

Each step must name a device of the block. A step that names another device, or no device, stops the run before it starts:

```text
╭──────────────── Cannot start: E0503 ────────────────╮
│ T: step 'Search My Topic' names device third, and   │
│ config.yaml has first, second.                      │
╰─────────────────────────────────────────────────────╯
```

A project with no `devices` block ignores the `device` column and logs one warning, so an older project with its own `device` column still runs.

## Pass values between devices

All devices share one store of values. A value that one device keeps with `store_as` is `${name}` on every device:

```csv title="modules/modules.csv"
module_name,module_step,param_1,param_2
Open Birch,Launch App,https://optics-framework.org/birch/
Sign In,Enter Text,${email_field},${email}
Sign In,Enter Text,${password_field},birch-demo
Sign In,Press Element,Sign in
Sign In,Assert Presence,Picked for you
Pick A Shoe,Press Element,Trail Runner 2
Pick A Shoe,Get Text,${product_name},store_as=shoe
Find The Same Shoe,Enter Text,${search_field},${shoe}
Find The Same Shoe,Press Element,${shoe}
Find The Same Shoe,Press Element,Add to cart
Find The Same Shoe,Assert Presence,Added to cart
```

```csv title="test_data/elements.csv"
Element_Name,Element_ID
email_field,//input[@id='email']
password_field,//input[@id='password']
search_field,css=#search
product_name,css=.pinfo h1
```

- `${email}` is a value of each device, so `Sign In` types `ava@birch.shop` on Ava's phone and `ben@birch.shop` on Ben's.
- `Pick A Shoe` runs on Ava's phone and keeps the product name as `shoe`. `Find The Same Shoe` runs on Ben's phone and types `${shoe}`, which is `Trail Runner 2`.
- A device reads its own values first. A step cannot store a name that a device value has: it fails with E0403.

Use this for one-time codes, order numbers, chat messages and anything else that one side makes and the other side must see.

Run the project. Each module line names its device:

```shell
$ optics execute birch-devices --output plain
RUNNING  test case "Ava shares a shoe with Ben"
PASS       module "Open Birch" on ava (2.1s)
PASS       module "Open Birch" on ben (0.8s)
PASS       module "Sign In" on ava (3.2s)
PASS       module "Sign In" on ben (0.3s)
PASS       module "Pick A Shoe" on ava (0.2s)
PASS       module "Find The Same Shoe" on ben (0.3s)
PASS     test case "Ava shares a shoe with Ben" (6.9s)
```

Here, and in the other examples on this page, the time at the start of each line and the keyword lines are left out.

## Use the block from code and tools

The `devices` block works in every way that you run Optics:

:::tabs{group="surface"}
::tab[Python]
`optics.device("ava")` gives the keywords of one device. The devices share one store.

```python title="test_share.py"
from optics_framework import Optics

optics = Optics()
optics.setup_from_file("config.yaml")
ava, ben = optics.device("ava"), optics.device("ben")
for phone in (ava, ben):
    phone.launch_app("https://optics-framework.org/birch/")
    phone.enter_text("//input[@id='email']", "${email}")
    phone.enter_text("//input[@id='password']", "birch-demo")
    phone.press_element("Sign in")
ava.press_element("Trail Runner 2")
optics.store_element("shoe", ava.get_text("css=.pinfo h1"))
ben.enter_text("css=#search", "${shoe}")
ben.assert_presence("${shoe}")
optics.quit()
```

`optics.use_device("ben")` sets the device of the calls that follow it on `optics` itself. With two devices and none chosen, a call on `optics` fails with E0501.

::tab[Robot Framework]
`Use Device` sets the device of the keywords that follow it:

```robot title="share.robot"
*** Test Cases ***
Ava shares a shoe with Ben
    Use Device    ava
    Press Element    Trail Runner 2
    ${shoe}=    Get Text    css=.pinfo h1
    Store Element    shoe    ${shoe}
    Use Device    ben
    Enter Text    css=#search    ${shoe}
```

::tab[optics live]
`optics live` opens every device of the block. The keywords act on the first one. `/device ben` moves them to Ben's phone. A recording belongs to one device, so save it before you change the device.

`/save` writes the device of each step into the `device` column.

::tab[optics generate]
`optics generate` writes code that runs the devices in turn. The Robot file has a `Use Device` line before each step:

```robot
Ava shares a shoe with Ben
    [Setup]    Setup Optics
    Use Device    ava
    Open Birch
    Use Device    ben
    Open Birch
```

For a suite with no `device` column, `optics generate --on ava` writes the code for one device.

::tab[HTTP]
One start call of `optics serve` starts a session for each device. The reply gives each device its own `session_id`:

```shell
$ curl -s -X POST http://127.0.0.1:8000/v1/sessions/start \
>   -H 'Content-Type: application/json' \
>   -d '{"elements_sources": ["playwright_find_element", "playwright_page_source", "playwright_screenshot"],
>        "devices": {
>          "first":  {"driver_sources": [{"playwright": {"enabled": true}}], "values": {"topic": "Appium"}},
>          "second": {"driver_sources": [{"playwright": {"enabled": true}}], "values": {"topic": "Selenium"}}}}'
{"session_id":"1d4ec60b-…","driver_id":null,"status":"created",
 "devices":{"first":{"session_id":"1d4ec60b-…-first","driver_id":"PLAYWRIGHT_SESSION"},
            "second":{"session_id":"1d4ec60b-…-second","driver_id":"PLAYWRIGHT_SESSION"}}}
```

Send each step to the session of its device. A start call with no `devices` gets the same reply as before.

::tab[MCP]
`start_session` takes `devices`: one entry for each device. An entry replaces `driver`, `app`, `url` and `elements_sources` of the call, adds to its `capabilities`, and gives the device its `values`:

```json
{"driver": "appium", "devices": {
  "ava": {"capabilities": {"platformName": "Android", "udid": "emulator-5554"}, "values": {"email": "ava@birch.shop"}},
  "ben": {"capabilities": {"platformName": "iOS", "udid": "5E0A1C2D-…"}, "values": {"email": "ben@birch.shop"}}}}
```

The agent passes the `session_id` of the device on each call. The steps resource of each session gives one device's steps, and `optics://project-format` shows how to write one suite from them.
:::

## Read the results

- Each line of the run names its device: `module "Pick A Shoe" on ava`.
- The JUnit report writes the device as `device` on each `<kw>`, on `<failure>` and on `<error>`. A failure message ends with a `Device:` line.
- A failed test case saves the screenshot and page source of every device: `failure_<test case>_<device>`. You see what Ben's phone showed when Ava's step failed.
- The end-of-run capture reads each device, and [error detection](/docs/run/error-detection) checks every screen and names the device of each match.

## Check the setup

`optics doctor` checks each device and names it in each row:

```text
  ✅ first: driver                     playwright enabled
  ✅ first: playwright settings        required settings present
  ✅ second: driver                    playwright enabled
  ✅ second: playwright settings       required settings present
```

`optics dry_run` checks the steps and the device of each step. On `main` it opens no device, so it needs no phone, server or browser.

## Keep waiting devices awake

While one device runs its steps, the others wait. A device server or farm can end a session that gets no command, often after about 10 minutes. Optics sends a small command to a device that has waited for 240 seconds. Set `OPTICS_DEVICE_IDLE_S` to change the time, or to `0` to send none.

## Take devices from the environment

A CI job or a device farm often chooses the phones at run time. `$from` reads the devices from an environment variable that holds a JSON object of device entries:

```yaml title="config.yaml"
devices:
  $from: $RUN_DEVICES
```

```shell
$ export RUN_DEVICES='{"ava": {"driver_sources": [{"appium": {"enabled": true, "url": "http://hub:4723", "capabilities": {"platformName": "Android", "udid": "R58N12ABCDE"}}}]}}'
$ optics execute birch-tests
```

An entry in the file replaces the entry of the same name in the variable. Write full paths in the JSON, not `./` paths. `optics execute`, `optics dry_run`, `optics live` and `optics doctor` read `$from`. The Python SDK, `optics generate`, `optics serve` and MCP need the devices written out.

## Give a device its own popup rules

A device can hold its own `popup_rules`. They come before the shared rules, and a device rule replaces a shared rule of the same name. Use this when one phone shows a dialog that the other does not, such as an iOS permission alert:

```yaml title="config.yaml"
devices:
  ben:
    driver_sources: [...]
    popup_rules:
      - name: Allow notifications
        detect:
          text_contains: ["Would Like to Send You Notifications"]
        action:
          type: alert
          target: Allow
```

[Popups](/docs/advanced/popups) explains each field.

## Run one suite on many devices

The `device` column is for a test case that needs several devices at the same time. To run the same suite on each of several devices, to finish sooner or to find device-only bugs, leave the column out and use `optics execute --on`. [Run a suite on many devices](/docs/run/devices) explains it.

## Troubleshooting

| What you see | What it means and what to do |
|---|---|
| `E0503` step names device `x`, and config.yaml has … | Correct the `device` cell, or add the device to the block. |
| `E0503` step names no device | Every step of a project with a `devices` block needs a device. |
| `driver_sources: … is enabled beside a devices block` | Move the driver into the entry of each device, and disable the one at the top level. |
| `devices: ava and ben both name udid …` | Two devices point at the same phone. Give each its own `udid`, `serial` or `camera_index`. |
| `E0403` when a step stores a value | The name is a value of a device. Use another name. |
| `E0501` Wait For Devices runs only in `optics execute --on` | The meeting keywords are for [pool runs](/docs/run/devices#meet-at-a-point). In a run with a `device` column, the devices already take turns. |
| A device fails at the start | The run names that device. Run `optics doctor` and fix its rows first. |

## See also

:::cards{cols="2"}
- [Run a suite on many devices](/docs/run/devices): Run the same suite on each device at once, or share the test cases out.
- [Organise a suite](/docs/create/organise): Setup, teardown and shared modules.
- [Variables](/docs/advanced/variables): `${name}`, `store_as` and the values that steps keep.
- [config.yaml reference](/docs/reference/config#devices): Every key of the `devices` block.
:::
