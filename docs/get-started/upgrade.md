---
title: Upgrade Optics
summary: Move to the newest release and check that your projects still run.
level: Beginner
time: 5 min
---

Optics publishes a new release every few weeks. You can upgrade in one command, and you can check afterwards that your projects still run.

## Check your version

```terminal
$ optics --version
```

## Upgrade

```terminal
$ optics upgrade
```

`optics upgrade` takes no flags. It keeps the extras you installed, such as `[appium]` or `[mcp]`, and it works out how Optics was installed:

| Optics was installed with | What `optics upgrade` does |
|---|---|
| The install script, `pip` or a virtual environment | Runs `pip install --upgrade` in the same environment, or `uv pip install --upgrade` when there is no pip. |
| `uv tool` or `pipx` | Runs `uv tool upgrade optics-framework` or `pipx upgrade optics-framework`. |
| `uvx` | Prints `uvx optics-framework@latest`. Run it yourself. |
| A uv, Poetry, PDM or Pipenv project | Prints that tool's command, for example `poetry add optics-framework@latest`, so the lockfile gets the new version. Run it yourself. |
| Windows | Prints the command. Run it from PowerShell, because Windows locks `optics.exe` while it runs. |
| A Python that the OS manages, or Conda | Explains why it cannot upgrade there, and how to make a virtual environment. |

Before it runs the installer, it prints `Upgrading Optics <installed> to <newest>.` When you already have the newest release, it prints `Optics <version> is the newest release.` and exits with code 0. When it only prints a command for you to run, it exits with code 1.

If PyPI does not answer, Optics prints `Could not look up the newest release on PyPI.` and the installer uses the newest release it finds.

## Read the update notice

Once a day, Optics asks PyPI for the newest release. When one is out, a command you run in a terminal ends with a notice on stderr, with the headline of each newer release. After an upgrade, the first command shows the headline of the new release one time, as `New in Optics <version>: …`. `optics doctor` shows the same check as a `release` row.

Optics keeps the result in `~/.optics/update.json`. To turn the check off, set `OPTICS_NO_UPDATE_CHECK=1`, or `DO_NOT_TRACK=1` to ask only PyPI and nothing else.

## Check your projects after upgrading

Run these two commands on a project you rely on:

```terminal
$ optics doctor <project-folder>
$ optics dry_run <project-folder>
```

`optics doctor` checks the engines, the drivers and the config. `optics dry_run` checks the keywords, their parameters and the names they use, without touching a device. If both pass, the project is ready to run with `optics execute`.