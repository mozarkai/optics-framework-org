---
title: Run a suite on many devices
nav: Many devices
summary: Run the same suite on several devices at once to find the bugs that only some devices have, or share the test cases out to finish sooner.
description: Run an Optics suite on several phones, browsers or cloud devices in parallel with optics execute --on, share test cases across a device pool with --split, sync devices with Wait For Devices, compare their values with Check Across Devices, and lease BrowserStack devices.
level: Intermediate
time: 12 min
status: Unreleased
---

`optics execute --on` runs one suite on several devices of your `devices` block at the same time. Each device runs every test case, so a bug that only one phone has shows up as a row that passes on one device and fails on another. Add `--split` and the devices share the test cases out instead, so a long suite ends sooner.

Device pools are on the `main` branch of Optics. No release has them yet, so [install from main](/docs/create/devices#install-from-main) first.

::scene{name="pool" caption="--on runs every test case on every device at once. --split gives each test case to the next free device, longest first, so the suite ends sooner."}

## Run on every device at once

The suite needs a [`devices` block](/docs/create/devices#name-your-devices) in `config.yaml`, and its steps name no device: each device runs the whole suite on its own.

The examples on this page run [`birch-shoppers`](https://github.com/mozarkai/optics-framework-org/tree/main/site/birch-shoppers), a Birch suite for two browsers that look like phones. The [devices playground](/playground/devices) replays a real run of it. Each device opens a different release of Birch:

```yaml title="config.yaml"
devices:
  ava:
    driver_sources:
      - playwright:
          enabled: true
          capabilities: {browser: chromium, headless: true, device: "Pixel 7"}
    values:
      email: ava@birch.shop
      release: "2.1"
  ben:
    driver_sources:
      - playwright:
          enabled: true
          capabilities: {browser: chromium, headless: true, device: "iPhone 15"}
    values:
      email: ben@birch.shop
      release: "2.2"
```

```csv title="test_cases/test_cases.csv"
test_case,test_step
Setup,Open Birch
Setup,Sign In
Shopper can add trail runners,Find A Shoe
Shopper can add trail runners,Add To Cart
Shoppers see one price,Find A Shoe
Shoppers see one price,Read The Price
Shoppers see one price,Agree On The Price
Shopper can check out,Find A Shoe
Shopper can check out,Add To Cart
Shopper can check out,Check Out
```

`Open Birch` opens `https://optics-framework.org/birch/?release=${release}`, so each device reads its own `release`. Name the devices with `--on`:

```shell
$ optics execute birch-shoppers --on ava ben
```

In a terminal, Optics shows one row for each test case and one column for each device:

```terminal
Test case                       ava         ben
─────────────────────────────────────────────────────
Shopper can add trail runners   PASS 0.5s   PASS 0.5s
Shoppers see one price          PASS 0.2s   PASS 0.3s
Shopper can check out           PASS 0.8s   FAIL 6.4s
6 test case runs on 2 devices in 12.0s

Differs by device:
  "Shopper can check out": PASS on ava; FAIL on ben: 'Order placed' is not on the screen. [E0201]

Report: birch-shoppers/execution_output/report.html
```

Release 2.2 of Birch signs the shopper out at checkout, so only Ben's checkout fails. **Differs by device** lists each test case that passed on some devices and failed on others: a bug that only some devices have.

- `--on` matches device names as `--include` matches test cases: it ignores case, and `*` and `?` are wildcards. `--on "*"` runs on every device of the block.
- Each device runs in its own process, with its own Suite Setup and Suite Teardown. Its files go to `execution_output/<device>/`.
- A device that cannot start, or is lost during the run, is named. Its test cases are errors, and the other devices go on.
- `--include` and `--exclude` choose the test cases, as in a single run.
- With `--output plain`, each line names its device: `PASS test case "Shopper can check out" on ava (0.8s)`.

## Share the test cases out

`--split` gives each test case to one device only. Each device takes the next test case when it is free:

```shell
$ optics execute birch-shoppers --on ava ben --split --output plain
PASS     test case "Shoppers see one price" on ben (0.2s)
PASS     test case "Shopper can add trail runners" on ava (0.5s)
FAIL     test case "Shopper can check out" on ben (6.4s) [E0201]
3 test case runs on 2 devices in 11.7s (7.1s of test case time)
```

Only the test case lines are shown here, without the time at the start of each line.

- The longest test cases go first, so no device is left with a long one at the end. Optics takes the times from the last `junit_output.xml`. A test case with no time gets the mean.
- When a device is lost during a test case, the test case goes back to the queue once, and another device runs it. The report notes that it moved.
- When the Suite Setup of a device fails, that device takes no more test cases, and the others go on.
- The run passes when every test case passed, whichever device ran it.

## Read the report

A pool run writes one `junit_output.xml`, with one `<testsuite>` for each device (`birch-shoppers on ava`), and `report.html`:

![The report.html of a pool run on two phones: 11 passed and 1 failed. Differs by device lists Shopper can check out, which passed on ava and failed on ben. A table shows each test case with its result on each device.](/media/docs/devices-pool-report.webp)

`report.html` is one file with nothing to fetch, so it opens from a CI artifact. A failed cell opens the screenshot that its device saved, with a link to the page source. A timeline at the end shows when each device ran each test case.

## Meet at a point

Each device runs at its own speed. Two keywords make devices meet, so that a test can compare them or start them together.

### Wait For Devices

Waits until every device reaches the same point, then all of them go on at the same moment. Use it to start a flow together, such as two shoppers who try to buy the last pair:

```csv title="modules/modules.csv"
module_name,module_step,param_1,param_2
Buy The Last Pair,Wait For Devices,ready
Buy The Last Pair,Press Element,Add to cart
```

| Parameter | Default | What it does |
|---|---|---|
| `point` | | The name of the meeting point. Every device waits at the same name. |
| `timeout` | `60` | Seconds to wait for the other devices. |

### Check Across Devices

Each device gives a value. Once every device has given it, each device checks all the values against one rule:

```csv title="modules/modules.csv"
module_name,module_step,param_1,param_2
Read The Price,Get Text,${price},store_as=price
Agree On The Price,Check Across Devices,${price},same
```

| Rule | Passes when |
|---|---|
| `same` | Every device has the same value. |
| `<value>: exactly <n>` | Exactly `n` devices have this value. `Booked: exactly 1` checks that only one device got the last seat. |
| `<value>: at most <n>` | No more than `n` devices have it. |
| `<value>: at least <n>` | At least `n` devices have it. |

A `${name}` in the rule takes the value of each device. `${ticket}: exactly 1` checks that every device got a different ticket. A rule that does not hold fails with E0401 and lists each value with its devices: `'same' does not hold: 2.1 on ava; 2.2 on ben.` A rule that is not one of these fails with E0403.

- A device that ended the test case without reaching the point, or was lost, is not waited for.
- With `--split`, only one device runs each test case, so a meeting goes on at once.
- Outside a pool run with one device, `Wait For Devices` goes on at once and `Check Across Devices` checks the one value. A run with a `device` column refuses both with E0501, because its devices already take turns.

## Check a pool suite without devices

`optics dry_run --on` checks the suite once for each device that you name, with the values of that device. It opens no device and leases nothing:

```shell
$ optics dry_run birch-shoppers --on ava ben
```

## Lease devices from BrowserStack

A device entry can lease phones from BrowserStack App Automate for the run, in place of one phone that you name. The entry needs one enabled Appium driver with the BrowserStack hub URL, and `bstack:options` with the device selector and your credentials:

```yaml title="config.yaml"
devices:
  cloud:
    lease:
      provider: browserstack
      count: 3
      wait_s: 300
    driver_sources:
      - appium:
          enabled: true
          url: "https://hub-cloud.browserstack.com/wd/hub"
          capabilities:
            platformName: Android
            appium:app: "bs://<app-id>"
            bstack:options:
              deviceName: "Samsung Galaxy S2[0-9].*"
              osVersion: "1[3-4].0"
              userName: ${BROWSERSTACK_USERNAME}
              accessKey: ${BROWSERSTACK_ACCESS_KEY}
```

```shell
$ optics execute birch-tests --on cloud --split
```

- `count` is how many devices the run leases. With more than one, the devices are named `cloud-1`, `cloud-2` and so on. Select the entry by its own name with `--on`.
- `deviceName` and `osVersion` are BrowserStack's own selectors: the first free device that matches.
- Optics reads your plan first and asks only for free devices, so your run does not wait in BrowserStack's queue. Other runs on the same account count against the plan.
- `wait_s` (default `600`) is how long a device may wait for a free slot. Past it, the device fails with E0107.
- A selector that matches no device that BrowserStack lists fails with E0108 before any session starts.
- Leases work only with `--on`.

## Stop a run

Press [[Ctrl]]+[[C]] to stop the run. Each device stops as a single run stops: its running test case is an error, and it ends its session. The pool then writes `junit_output.xml` and `report.html`. A second [[Ctrl]]+[[C]] also stops the devices that still connect, and a third ends every device at once. The exit code is `130`.

## Options

| Option | What it does |
|---|---|
| `--on DEVICE ...` | Run the suite on these devices of the `devices` block, at once. |
| `--split` | With `--on`, share the test cases out across the devices. |
| `--repeat N` | Run each test case `N` times, shared across the devices. See [Find flaky tests](/docs/run/flaky). |
| `--include`, `--exclude` | Choose the test cases, as in a single run. |
| `--output plain` | One line for each step, with its device. `jsonl` prints one JSON event per line. |

`--runner pytest` does not work with `--on`.

## Troubleshooting

| What you see | What it means and what to do |
|---|---|
| `E0503` the project has no devices block | `--on` needs a [`devices` block](/docs/create/devices#name-your-devices). |
| `E0503` the steps name devices | A suite with a `device` column runs its devices in turn, with plain `optics execute`. For `--on`, remove the column. |
| A test case is an error on one device only | That device was lost or did not start. The report says why. Run `optics doctor` for that device. |
| `E0107` | No BrowserStack device was free in time. Raise `lease.wait_s`, or run when other runs end. |
| `E0108` | BrowserStack lists no device that matches `deviceName` and `osVersion`. Widen the selector. |
| `E0401` in Check Across Devices | The devices gave values that break the rule. The message lists each value with its devices. |

## See also

:::cards{cols="2"}
- [Use several devices in one test](/docs/create/devices): A test case whose steps run on different devices.
- [Find flaky tests](/docs/run/flaky): Repeat test cases and name the likely cause of a failure.
- [Run tests in CI](/docs/run/ci): Run a suite on every change.
- [Read the results](/docs/run/results): The JUnit report and the files of a run.
:::
