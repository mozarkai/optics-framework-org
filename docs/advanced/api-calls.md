---
title: Call APIs in a test
nav: Call APIs
summary: Call an HTTP API in the middle of a test, check the response, and use values from it in later steps.
level: Advanced
time: 12 min
---

Some steps are faster or more reliable through an API than through the screen: creating a test account, fetching today's offer code, or checking that an order reached the backend. `Invoke API` calls an endpoint you describe in a YAML file, checks the response, and saves values from it as variables for later steps.

The example on this page runs as written. It uses [DummyJSON](https://dummyjson.com), a free public API for testing.

:::steps
### Describe the API

Create a YAML file anywhere in the project, with a top-level `api:` key. Group endpoints into **collections**, each with a base URL:

```yaml title="test_data/api.yaml"
api:
  collections:
    dummyjson:
      name: "DummyJSON"
      base_url: "https://dummyjson.com"
      global_headers:
        content-type: "application/json"
      apis:
        login:
          name: "Sign in"
          endpoint: "/auth/login"
          request:
            method: POST
            body:
              username: "${api_username}"
              password: "${api_password}"
          expected_result:
            expected_status: 200
            jsonpath_assertions:
              - path: $.accessToken
                condition: "len($) > 0"
            extract:
              access_token: $.accessToken
        me:
          name: "Who am I"
          endpoint: "/auth/me"
          request:
            method: GET
            headers:
              Authorization: "Bearer ${access_token}"
          expected_result:
            extract:
              email: $.email
```

- **`request`** sets the method, headers and a JSON body. `${name}` is replaced anywhere in the endpoint, headers and body.
- **`expected_status`** is the HTTP status that the response must have. The step fails when the status is different, before Optics runs any other check or extracts any value.
- **`jsonpath_assertions`** checks the response. `path` picks a value, and `condition` is a small expression where `$` stands for that value. A false condition fails the step.
- **`extract`** saves values from the response as variables, using JSONPath: `$.accessToken`, `$.customer.id`, `$.items[0].name`.

### Add the inputs to your elements file

```csv title="test_data/elements.csv"
Element_Name,Element_ID
api_username,emilys
api_password,emilyspass
access_token,placeholder
email,placeholder
```

The `placeholder` rows let `optics dry_run` accept variables that only get their value during the run.

### Call the endpoints in a module

Refer to an endpoint as `collection.name`:

```csv title="modules/modules.csv"
module_name,module_step,param_1
Sign In Over The API,Invoke API,dummyjson.login
Sign In Over The API,Invoke API,dummyjson.me
```

Add a test case that runs the module:

```csv title="test_cases/test_cases.csv"
test_case,test_step
API sign in works,Sign In Over The API
```

The first call signs in and saves `access_token`. The second sends the token and saves the account's `email`. From here, any step can use `${email}`: type it into a field, check it on screen, or compare it in a [condition](/docs/advanced/conditions).

A project with only API and other flow control steps needs no driver. Set every `driver_sources` entry in `config.yaml` to `enabled: false`. If a step uses an action, app or verification keyword, enable a driver.

### Run it

```shell
$ optics execute api-demo
```

```terminal
└── API sign in works                                       |  1.31s |    PASS
    └── Sign In Over The API                                |  1.31s |    PASS
        ├── Invoke API (dummyjson.login)                    |  0.66s |    PASS
        └── Invoke API (dummyjson.me)                       |  0.64s |    PASS
```

Every request and response is logged to `execution_output/api_details.log`, and to `api_details.har`, which you can open in a browser's developer tools.
:::

## Combine API and UI steps

A common pattern is to set up data through the API, then check it in the app:

```csv title="modules/modules.csv"
module_name,module_step,param_1,param_2
Order Shows In App,Invoke API,birch.create_order
Order Shows In App,Press Element,Orders
Order Shows In App,Assert Presence,${order_number}
```

Creating the order through the API takes a second. Going through the checkout screens takes a minute and tests something you probably cover elsewhere.

## How a YAML body is sent

A `body` written as YAML, whether a mapping, a list or one value, is sent as JSON. Header values are sent as text, as written.

Unreleased: on `main`, each unquoted value in a body is read by JSON's rules, not by YAML 1.1's:

- **A JSON number** is a number: `2`, `-0`, `1.10`, `1e2`. A number is sent as its value, so `1.10` goes as `1.1`. A value in a mapping or list too large for a float, such as `1e400`, is sent as the text `"1e400"`.
- **`true`, `false` and `null`** keep their type, also as `True`, `FALSE` or `Null`. `~` and an empty value are `null`.
- **Anything else is text**, sent as written: `0123`, `12:30`, `NO`, a date such as `2026-12-24`.
- **A key is always text**: `0123: a` sends `{"0123": "a"}`.

This applies in nested mappings and lists, and to values that a `<<: *base` merge brings in. To send a value as YAML reads it, quote it or tag it: `'0123'` is text, `!!int 0123` is 83 and `!!str 12` is `"12"`.

Some values are sent differently than before:

| Written unquoted | Before | Now |
|------|------|------|
| `yes`, `no`, `on`, `off` (also `Yes`, `NO`, ...) | `true` / `false` | `"yes"`, `"no"`, `"on"`, `"off"` |
| `0123` | `83` | `"0123"` |
| `12:30` | `750` | `"12:30"` |
| `1_000`, `.5`, `+1`, `0x1F`, `1.` | `1000`, `0.5`, `1`, `31`, `1.0` | the text as written |
| `.nan`, `.inf`, `1.0e+400` | the step fails | the text as written |
| `0123`, `1.10`, `yes` as a key | `"83"`, `"1.1"`, `"true"` | `"0123"`, `"1.10"`, `"yes"` |
| `NaN`, `Infinity` as the whole body | `NaN`, `Infinity`, which is not JSON | `"NaN"`, `"Infinity"` |
| `1e2`, `1E+2` | `"1e2"`, `"1E+2"` | `100.0` |
| `2026-12-24 09:30:00` | `"2026-12-24T09:30:00"` | `"2026-12-24 09:30:00"` |

A server that treats any non-empty string as true now gets true for `no`. Write `false` for a boolean.

A body written as text, such as `'{"ratio": NaN}'`, is still sent as written; only a text body that is just `NaN`, `Infinity` or `-Infinity` goes as a JSON string.

## Good to know

- **Responses must be JSON** when an endpoint has `expected_result`. Other responses fail the step.
- **A different status fails the step.** With `expected_status` set, the failure reads, for example, `API 'Sign in' returned status 200, expected 401.` It has no error code. `json_schema` is accepted in the file but not checked yet. Check a field in the body instead.
- **Every request times out after 30 seconds.** `request.timeout` isn't used yet.
- **Keep credentials out of the file.** Put them in variables and read them from the environment with `Read Data,ENV:BIRCH_API_PASSWORD,store_as=api_password`. See [Variables](/docs/advanced/variables#hide-sensitive-values).
- **API logs are not masked.** `api_details.log` and `api_details.har` show requests and responses in clear text, secrets included. Values from `extract` are not hidden in other logs either.
- **The top-level key must be `api:`.** A file starting with `apis:` is recognised but loads nothing.

## See also

- [Invoke API reference](/docs/reference/keywords/flow#invoke-api)
- [Variables](/docs/advanced/variables)
- [Conditions and loops](/docs/advanced/conditions)
