---
title: Generate pytest or Robot code
nav: Generate code
summary: Turn a CSV or YAML suite into a pytest or Robot Framework file you can extend with code.
level: Advanced
time: 5 min
---

`optics generate` reads a suite and writes the same test as code: a pytest file or a Robot Framework file. Use it when a suite needs logic the files can't express, or when you're moving a suite into a codebase that already runs everything through pytest or Robot.

The generated file is a starting point. Once you edit it, it no longer follows the suite files, so keep the suite as the source of truth for as long as you can.

## Generate a file

```shell
$ optics generate birch-tests
Generated test file: birch-tests/generated/Tests/test_generated.py
Generated requirements file: birch-tests/generated/requirements.txt
```

For Robot Framework:

```shell
$ optics generate birch-tests --framework robot --output checkout.robot
```

| Option | Default | What it does |
|---|---|---|
| `--framework` | `pytest` | `pytest` or `robot`. |
| `--output` | `test_generated.py` or `test_generated.robot` | The file name. It's always written to `<project>/generated/Tests/`. |

The project needs a file named exactly `config.yaml`, plus test cases, modules and an elements file.

## What you get

Each module becomes a function (or Robot keyword), each test case becomes a test, and elements become a dictionary:

```python title="generated/Tests/test_generated.py"
ELEMENTS = {
    'username_field': "//input[@id='user-name']",
    'login_button': "//input[@id='login-button']",
}

def sign_in(optics: Optics) -> None:
    optics.enter_text(ELEMENTS['username_field'], 'standard_user')
    optics.press_element(ELEMENTS['login_button'])
    optics.assert_presence('Products')

def test_shopper_can_add_a_backpack(optics):
    open_the_store(optics)
    sign_in(optics)
```

Run it with pytest from the `generated/Tests` folder:

```shell
$ pip install -r birch-tests/generated/requirements.txt
$ cd birch-tests/generated/Tests
$ pytest test_generated.py
```

A Robot Framework file runs from the same folder with the `robot` command. A Robot export lists `robotframework` in `generated/requirements.txt`, so the same install covers it:

```shell
$ pip install -r birch-tests/generated/requirements.txt
$ cd birch-tests/generated/Tests
$ robot checkout.robot
```

## What isn't converted

- **Only the first value of each element** is used. Fallbacks are dropped. Pass a list to keep them: `optics.press_element([ELEMENTS['login_button'], 'Login'])`.
- **Flow-control keywords** (Run Loop, Condition, Read Data, Evaluate, Invoke API and others) and a few more, such as Select Dropdown Option, aren't converted. Steps that use them are left out of the generated code silently. Check the output against your modules.
- **`store_as` cells** are passed to the method as plain text, such as `get_text(..., 'store_as=price')`, which breaks the call. Use the return value instead. See [Use Optics from Python](/docs/create/python). Unreleased: on `main`, a `store_as` cell becomes `optics.store_element('price', lambda: optics.get_text(...))`.
- **`${name}` inside other text** is written as typed: `'Hi ${first}!'`.
- **Every `${name}` comes from the elements file.** A suite that sets values during the run, with Evaluate, Date Evaluate or `store_as`, runs as it is with `optics execute`. Unreleased: on `main`, the code keeps `${name}` as written, and Optics reads the value when the step runs, also a value that an earlier step stored.
- **Suite Setup and Suite Teardown** become ordinary tests.
- **Image templates** are copied only if they're in an `input_templates/` folder at the project's top level.

## Several devices

Unreleased: on `main`. For a project with a [`devices` block](/docs/create/devices), the code runs each step on its device: `pick_a_shoe(optics.device('ava'))` in pytest, and a `Use Device    ava` line before the step in Robot. A value that a step stores on one device is `${name}` on every device. For a suite with no `device` column, `--on ava` writes the code for that one device.

## See also

- [Use Optics from Python](/docs/create/python)
- [Use Optics in Robot Framework](/docs/create/robot)
- [CLI reference](/docs/reference/cli)
