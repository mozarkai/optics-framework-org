---
title: Run tests in CI
summary: Run the same suite on every pull request and read the results in your CI system.
level: Intermediate
time: 15 min
---

A suite earns its keep when it runs on every change. In CI, Optics needs the same three things as on your machine: Optics itself, the engines in your `config.yaml`, and something to drive. It reports through its exit code and a JUnit file, which every major CI system understands.

::scene{name="ci" caption="Every push installs Optics, runs the suite, and publishes the JUnit report as a check on the pull request."}

## Run a web suite

Web suites are the easiest to run in CI, because the browser runs on the CI machine itself.

:::tabs{group="ci"}
::tab[GitHub Actions]
```yaml title=".github/workflows/optics.yml"
name: Optics

on: [push, pull_request]

permissions:
  contents: read
  checks: write   # lets the report step post a check

jobs:
  web:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7

      - uses: actions/setup-python@v7
        with:
          python-version: "3.12"

      - name: Install Optics and the browser
        run: |
          pip install "optics-framework[playwright]"
          python -m playwright install --with-deps chromium

      - name: Run the suite
        run: optics execute birch-tests

      - name: Publish results
        if: always()
        uses: mikepenz/action-junit-report@v6
        with:
          report_paths: birch-tests/execution_output/junit_output.xml

      - name: Keep the run output
        if: failure()
        uses: actions/upload-artifact@v7
        with:
          name: optics-output
          path: birch-tests/execution_output/
```
::tab[GitLab CI]
```yaml title=".gitlab-ci.yml"
optics-web:
  image: python:3.12-bookworm
  script:
    - pip install "optics-framework[playwright]"
    - python -m playwright install --with-deps chromium
    - optics execute birch-tests
  artifacts:
    when: always
    paths:
      - birch-tests/execution_output/
    reports:
      junit: birch-tests/execution_output/junit_output.xml
```
::tab[CircleCI]
```yaml title=".circleci/config.yml"
version: 2.1

jobs:
  optics-web:
    docker:
      - image: python:3.12-bookworm
    steps:
      - checkout
      - run:
          name: Install Optics and the browser
          command: |
            pip install "optics-framework[playwright]"
            python -m playwright install --with-deps chromium
      - run:
          name: Run the suite
          command: optics execute birch-tests
      - run:
          name: Prepare CircleCI test results
          when: always
          command: |
            python - \<<'PY'
            from pathlib import Path
            import xml.etree.ElementTree as ET

            report = ET.parse("birch-tests/execution_output/junit_output.xml")
            for case in report.iter("testcase"):
                for keyword in list(case.findall("kw")):
                    case.remove(keyword)
            Path("circleci-test-results").mkdir(exist_ok=True)
            report.write("circleci-test-results/junit.xml", encoding="utf-8", xml_declaration=True)
            PY
      - store_test_results:
          path: circleci-test-results
      - store_artifacts:
          path: birch-tests/execution_output
          destination: optics-output

workflows:
  optics:
    jobs:
      - optics-web
```

Save this file in your repository and connect the repository to a CircleCI project. Commit your web suite in `birch-tests`, or replace that path in the run and upload steps with your suite's folder. Set `headless: true` as shown below.

CircleCI shows the JUnit report in the job's **Tests** tab and the run output under **Artifacts**. Both upload steps run even when the test step fails. Keep the test command's non-zero exit code so CircleCI marks the job as failed; do not add `|| true`.

Optics 1.11.7 includes keyword details (`<kw>`) that CircleCI's test-results parser rejects. The preparation step removes those details from a separate copy, preserving the test cases and their failures. The original report, screenshots, and logs remain in the artifacts. A missing report makes the preparation step fail.
:::

CI machines have no display, so set `headless: true` under the Playwright `capabilities` in `config.yaml`:

```yaml title="config.yaml"
driver_sources:
  - playwright:
      enabled: true
      capabilities:
        browser: chromium
        headless: true
```

To use a browser grid instead of a local browser, set the Playwright `url` and keep the token in a CI secret. Then you do not need `playwright install`. See [Use a remote browser](/docs/platforms/web#use-a-remote-browser).

In GitHub Actions, the `permissions` block lets the report step post its check. Without it, the step logs `Resource not accessible by integration` and no check appears. Pull requests from forks always get a read-only token, so on those the results are in the job log only.

## Run an Android suite

Android suites need an emulator and an Appium server on the CI machine. Linux runners with hardware acceleration, such as GitHub's `ubuntu-latest`, can run the Android emulator.

```yaml title=".github/workflows/optics-android.yml"
name: Optics Android

on: [pull_request]

permissions:
  contents: read
  checks: write

jobs:
  android:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7

      - name: Enable KVM
        run: |
          echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm4all.rules
          sudo udevadm control --reload-rules
          sudo udevadm trigger --name-match=kvm

      - uses: actions/setup-python@v7
        with:
          python-version: "3.12"
      - uses: actions/setup-node@v7
        with:
          node-version: 22

      - name: Install Optics and Appium
        run: |
          pip install "optics-framework[appium]"
          npm install -g appium
          appium driver install uiautomator2

      - name: Run the suite on an emulator
        uses: reactivecircus/android-emulator-runner@v2
        with:
          api-level: 34
          arch: x86_64
          script: |
            adb install app/build/outputs/apk/debug/app-debug.apk
            appium > appium.log 2>&1 &
            sleep 5
            optics execute birch-tests

      - name: Publish results
        if: always()
        uses: mikepenz/action-junit-report@v6
        with:
          report_paths: birch-tests/execution_output/junit_output.xml
```

Make sure `deviceName` in `config.yaml` matches the emulator (`emulator-5554` for the first one), and that `appPackage` and `appActivity` match the app you install.

## Read the CI log

A CI log is not a terminal, so `optics execute` and `optics dry_run` print one line for each test case, module and keyword, in place of the live tree. The lines go to stdout and the logs go to stderr. A failed keyword gives its reason and error code:

```text
16:52:17 RUNNING  test case "Shopper can find a shoe"
16:52:17 RUNNING    module "Find A Shoe"
16:52:17 RUNNING      keyword "Assert Presence"
16:52:47 FAIL         keyword "Assert Presence" (30.0s): 'Free returns' is not on the screen. [E0201]
16:52:47 FAIL       module "Find A Shoe" (30.7s) [E0201]
16:52:47 FAIL     test case "Shopper can find a shoe" (30.7s) [E0201]
```

The lines show no totals. A run that fails ends with `FAIL run "Execution": Some test cases failed`. An on-screen error shows as a failed `on-screen-error-detection` test case before that line. For the totals, publish `junit_output.xml` as the examples on this page do.

For a tool that reads the run, add `--output jsonl` to get one JSON event on each line. Do not add `--no-use-printer`. It shows no progress, only the logs. See [Choose the output](/docs/reference/cli#choose-the-output).

Optics does not check for updates when the `CI` variable is set, so the log has no update notice. `optics upgrade` still asks PyPI for the newest release.

## Decide pass or fail

`optics execute` exits with a non-zero code when a run does not pass, so the run step fails the job by itself:

| Code | Meaning |
|---|---|
| `0` | Every test case passed. |
| `1` | A test case failed, or an [error screen](/docs/run/error-detection) was found. The run also exits with `1` when it cannot start, for example when the server is not reachable. |
| `2` | The command line is not valid. |
| `3` | A name in `--include`, `--exclude` or the config `include` and `exclude` matches no test case. |
| `130` or `143` | A person or the CI system stopped the run with [[Ctrl]]+[[C]] or SIGTERM. |

Optics also writes `junit_output.xml` when it stops with `130` or `143`. A run that cannot start because of the project, such as a bad config, writes no report. See [What each outcome writes](/docs/run/results#what-each-outcome-writes).

An error screen adds a failing `on-screen-error-detection` test case to the report and changes the exit code to `1`. You do not need extra settings to fail the build on it.

## Make CI runs reliable

- **Install the latest Optics.** The install lines on this page name no version, so a workflow you copy keeps up with each release. Read the [release notes](/releases) when a run starts to behave differently.
- **Run `optics dry_run` first** in a fast job. It catches typos in seconds, before you pay for an emulator.
- **Split a long suite** into parallel jobs with `--include` and `--exclude`, for example `optics execute birch-tests --include "checkout*"` in one job. See [Pick test cases](/docs/reference/cli#pick-test-cases).
- **Start from a clean output folder.** CI checkouts usually are. On reused machines, delete `execution_output/` before the run.
- **Keep the artifacts.** Upload `execution_output/` when a run fails (see the web example). Its logs and screenshots usually explain the failure faster than the CI log.
- **Keep secrets out of the suite.** Pass model API keys such as `GEMINI_API_KEY`, `OPENAI_API_KEY` or `ANTHROPIC_API_KEY` as CI secrets, in environment variables. Optics writes `****` in place of a secret in the console, the logs and the JUnit report. See [Hide sensitive values](/docs/advanced/variables#hide-sensitive-values).
- **Wait for screens to load.** Runners are often slower than your laptop. Put `Assert Presence` before actions that follow a screen change, rather than adding `Sleep` steps.

## See also

- [Readiness checklist](/docs/run/checklist)
- [Read the results](/docs/run/results)
- [Android](/docs/platforms/android) and [Web](/docs/platforms/web) setup
- [Run desktop tests in CI](/docs/platforms/desktop#run-in-ci) on Linux and Windows runners
