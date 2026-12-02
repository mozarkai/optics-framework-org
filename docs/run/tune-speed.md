---
title: Tune run speed
nav: Tune speed
summary: Find where a suite spends time and check whether a change makes it faster.
level: Intermediate
time: 5 min
---

Start with one slow test case that can run on its own. Use its report to find where the time goes, then change one setting and run the same case again.

## Measure a baseline

Pick a case that passes consistently. Keep the app version, device or browser, and test data the same while you compare runs. Set `file_log: true` in `config.yaml` for both runs if you want the locator attempts in the log.

Run the case with plain output so you can see each step's time in the terminal. Replace the folder and case name with yours.

```shell
optics execute birch-tests --include "Shopper can sign in" --output plain
```

Save a copy of `execution_output/junit_output.xml` after each run. Three runs give you a first look at how much the time varies. Compare the middle result from each group of three and keep the fastest and slowest times for context.

## Find the slow step

Open a saved report and find the `<testcase>` for your selected case. Its `time` is the case duration in seconds. Inside it, a module is a `<kw type="setup">` and each step is a child `<kw>` with an `elapsed` time. Check Suite Setup and Suite Teardown too if the case itself is quick. They have their own results in the report. [Read the JUnit report](/docs/run/results#read-the-junit-report).

For a slow element step, search `execution_logs.log` for the element's name or its locator value. If the log shows several misses before a match, try putting a reliable locator first in the element's list. If the time is in `Launch App`, investigate browser or app startup before tuning that step's locators. [Define elements](/docs/elements/define).

## Measure one change

If the suite writes a screenshot for many steps, try turning captures off. Save your original setting, then update `config.yaml` for the comparison.

```yaml title="config.yaml"
save_captures: false
```

Run the same command three more times. Check that the same case and steps still pass, then compare the saved reports. If the difference is similar to the variation you saw in the baseline, repeat the comparison before deciding. With captures off, you give up the before-step, detection and area-of-interest screenshots and `failed_steps_elements.json`. Keep captures on for runs where you need that evidence. [Capture settings](/docs/reference/config#save-captures).
