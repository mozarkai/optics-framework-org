---
title: Test websites
nav: Web
summary: Set up Playwright or Selenium, then run your tests in a browser.
level: Beginner
time: 10 min
---

Optics tests websites with one of two drivers. **Playwright** starts a browser on your machine and needs no server. **Selenium** sends commands to a WebDriver server, such as a Selenium Grid, which runs the browser.

We recommend Playwright unless you already run a Selenium Grid, or need Firefox or a real Chrome on remote machines. The examples use the [Sauce Labs demo store](https://www.saucedemo.com), which you can sign in to with `standard_user` / `secret_sauce`.

## Set up

:::tabs{group="web"}
::tab[Playwright]
Install the engine. Optics also downloads the Chromium browser that Playwright uses:

```shell
$ optics setup --install playwright
```

Then enable the driver and its three element sources:

```yaml title="config.yaml"
driver_sources:
  - playwright:
      enabled: true                          # no url and no server needed
      capabilities:
        browser: chromium                    # or firefox, webkit
        headless: false                      # true: no window
        # viewport: {width: 1280, height: 800}
elements_sources:
  - playwright_find_element: {enabled: true}
  - playwright_page_source:  {enabled: true}
  - playwright_screenshot:   {enabled: true}
```

`optics setup` downloads only Chromium. For Firefox or WebKit, run `python -m playwright install firefox` or `webkit` in the Optics environment.

There's no server to start, so `optics execute` skips its preflight check for Playwright.

Chromium starts without the automation flags, so `navigator.webdriver` is `false`, as in a browser that a person opens. Selenium Chrome starts in the same way.

::tab[Selenium]
Install the engine:

```shell
$ optics setup --install selenium
```

Selenium needs a WebDriver server. The quickest is Selenium's Docker image, which runs Chrome inside a container:

```shell
$ docker run -d -p 4444:4444 selenium/standalone-chrome
```

For Firefox, use `selenium/standalone-firefox`. If you already run a Selenium Grid, point `url` at it instead.

Then enable the driver and its element sources:

```yaml title="config.yaml"
driver_sources:
  - selenium:
      enabled: true
      url: "http://localhost:4444/wd/hub"   # your Grid or standalone server
      capabilities:                          # must not be empty
        browserName: chrome                  # required: chrome or firefox
        browserURL: "https://www.saucedemo.com"  # page opened when the browser starts
elements_sources:
  - selenium_find_element: {enabled: true}
  - selenium_page_source:  {enabled: true}
  - selenium_screenshot:   {enabled: true}
```

`capabilities` must include `browserName`, and only `chrome` and `firefox` work. `optics configure` writes `capabilities: {}` for Selenium, which can't start, so add these keys by hand. Other keys under `capabilities`, such as `browserVersion` or `platformName`, are passed to the browser as WebDriver capabilities.

Optics reads two capabilities itself and does not send them to the server: `browserURL`, the page that `Launch App` opens when it gets no URL, and `element_timeout_ms`, how long Optics waits for an element before it acts on it (default `10000`).

Before each run, `optics execute` checks that the server answers at `url`. If it doesn't, Optics stops with a "Cannot start" panel. Set `OPTICS_SKIP_PREFLIGHT=1` to skip the check.
:::

Then check the setup and run your tests:

```shell
$ optics doctor my-web-tests
$ optics execute my-web-tests
```

## Open the site

Launch App starts the browser. How it picks the page depends on the driver:

| Step | Playwright | Selenium |
|---|---|---|
| `Launch App,https://www.saucedemo.com` | Opens the browser at that URL. | Opens the browser at that URL the first time. |
| `Launch App` with no URL | Opens a blank page. | Opens `browserURL`, or a blank page if it isn't set. |
| `Launch Other App,https://www.saucedemo.com/cart.html` | Opens the URL in a new tab. | Goes to the URL in the current tab. |

We recommend putting the URL in the Launch App step. Then the same module works with both drivers.

## Write steps for the web

Here is a full sign-in test for the Sauce Labs demo store. It works with both drivers:

```csv title="test_data/elements.csv"
Element_Name,Element_ID
username_field,//input[@id='user-name']
password_field,//input[@id='password']
login_button,//input[@id='login-button']
backpack_add_button,//button[@id='add-to-cart-sauce-labs-backpack']
```

```csv title="modules/modules.csv"
module_name,module_step,param_1,param_2
Open the store,Launch App,https://www.saucedemo.com
Open the store,Assert Presence,Swag Labs,15
Sign in,Enter Text,${username_field},standard_user
Sign in,Enter Text,${password_field},secret_sauce
Sign in,Press Element,${login_button}
Sign in,Assert Presence,Products,10
Add the backpack,Press Element,${backpack_add_button}
Add the backpack,Assert Presence,Remove,5
```

```csv title="test_cases/test_cases.csv"
test_case,test_step
Shopper can add a backpack,Open the store
Shopper can add a backpack,Sign in
Shopper can add a backpack,Add the backpack
```

### Locators for web pages

| Kind | Example | Playwright | Selenium |
|---|---|---|---|
| XPath | `//input[@id='user-name']` | Yes, also with `xpath=` | Yes. Leave out `xpath=`. |
| Visible text | `Products`, `text=Add to cart` | Yes | Yes |
| Bare id or name | `user-name` | No. Write `id=user-name`. | Yes. Tried as an id, name, class or link text when no text matches. |
| CSS selector | `#user-name`, `.inventory_item_name`, `css=button[data-test='login-button']` | Yes | No |
| Attribute prefix | `id=user-name`, `data-test=login-button`, `label=Username`, `placeholder=Username`, `role=button` | Yes | No |
| Alt text and title | `alt=Birch logo`, `title=Open the cart` | Yes | No |
| Test id | `testid=save-btn`, `data-testid=save-btn` | Yes | No |
| Exact text | `text="Save"` | Yes. It does not match `Save changes`. | No |
| Locators from other agent browsers | `loc=css:button.save`, `loc=role:button[name="Save changes"]`, `loc=href:/next` | Yes | No |
| Inside an iframe | `frame=#payment >> Pay`, `frame=//iframe[@name='checkout'] >> css=#card` | Yes | No |
| Image | `cart_icon.png` | With image matching on | With image matching on |

We recommend XPath for web elements. It's the one kind of value that works the same way with both drivers, so you can switch drivers without editing elements.

A prefix can be in any case. `Get Interactive Elements` lists an element with a pointer cursor as tappable, even when it has no role, link or click attribute.

On Playwright, actions wait up to 10 seconds for the element to show. When a locator matches several elements, the log names the count and the one Optics used. Add `index=` or a more specific locator to pick another.

Playwright looks for an element in the page first, then in each iframe on it, so an element that only an iframe holds needs no prefix. When the page and an iframe both hold a match, the page's wins; name the iframe with `frame=`, its CSS selector or XPath, `>>` and the element. Frames nest: `frame=#outer >> frame=#inner >> Pay`. `Get Interactive Elements` and the MCP `elements` resource list an iframe's elements with their place on the page and a `frame=` locator, so a recorded step replays as it is.

To see an element's id or attributes, right-click it in Chrome and choose **Inspect**. [Define elements](/docs/elements/define) explains each kind of value.

## Press keys

| Driver | How to press Enter | Other keys |
|---|---|---|
| Playwright | `Press Keycode,Enter` or `Enter Text Using Keyboard,<enter>` | `Tab`, `Escape`, `Backspace`, `Delete`, `Space`, `ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`, and other [Playwright key names](https://playwright.dev/docs/api/class-keyboard#keyboard-press) |
| Selenium | `Enter Text Using Keyboard,<enter>` | `<tab>`, `<backspace>`, `<space>`, `<escape>` |

Press Keycode isn't supported on Selenium. The keys go to whichever field has focus, so press the field first.

On Playwright, Press Keycode accepts a key name in any case. `ESC`, `arrowdown` and `KEYCODE_ENTER` work in the same way as `Escape`, `ArrowDown` and `Enter`. A name that Optics does not know fails with [E0403](/docs/reference/errors#e04-keywords-and-parameters) and lists the valid names.

## Emulate a phone

Set `device` to a [Playwright device name](https://github.com/microsoft/playwright/blob/main/packages/playwright-core/src/server/deviceDescriptorsSource.json). The page gets that phone's screen size, user agent and touch input:

```yaml title="config.yaml"
driver_sources:
  - playwright:
      enabled: true
      capabilities:
        browser: chromium     # webkit for an iPhone, to get Safari's engine
        device: "iPhone 15"
```

An emulated phone is still a desktop browser. To test the real Chrome or Safari on a phone, see [Test mobile websites](/docs/platforms/mobile-web).

## Start signed in from a saved file

Sign in once, save the browser state to a file, and every run starts signed in. Sign in by hand in the window that opens, then close it:

```shell
$ python -m playwright open --save-storage=auth.json https://www.saucedemo.com
```

Then point `storage_state` at the file. The path is relative to the project folder:

```yaml title="config.yaml"
driver_sources:
  - playwright:
      enabled: true
      capabilities:
        storage_state: auth.json
```

:::warning
The file holds live session cookies. Do not commit it to version control.
:::

To save the state of a Chrome profile that is already signed in, start Chrome with `--remote-debugging-port=9222 --user-data-dir=<dir>`, then run:

```python
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    p.chromium.connect_over_cdp("http://127.0.0.1:9222").contexts[0].storage_state(path="auth.json")
```

Every run then opens a fresh context with the saved sign-ins, on this computer or in a remote browser, and you can still use `device` or `viewport`.

- Cookies that belong to a browser extension are left out, because Chromium refuses to set them in a new context.
- Some sites end a session when the user agent changes, so a `device` can sign you out of them.
- Through `optics serve` or `optics mcp`, send the JSON object of the state as `storage_state`, not a path.

## Start signed in with a browser profile

Use the `chrome` driver when you are signed in to the site in Chrome, Brave or Edge on the same computer. Optics drives that browser through its own extension, so the run has your sign-ins and you do not sign in again. Use version 125 or later of the browser.

The `chrome` driver is on the `main` branch of Optics. No release has it yet, so [install from main](/docs/create/devices#install-from-main) first. A release starts signed in with `profile` in the Playwright capabilities instead: the directory of a Chrome or Edge profile, its name or its account email.

Each of the three options keeps sign-ins in a different place:

| Option | Use it when | Sign-ins come from |
|---|---|---|
| `storage_state` (Playwright) | The run must work on any computer, in CI, with `device` or in a remote browser. | A file that Playwright saved. See [Start signed in from a saved file](#start-signed-in-from-a-saved-file). |
| The `chrome` driver | You are signed in to Chrome, Brave or Edge on this computer. | Your own browser profile. The run opens its own tab in it. |
| `user_data_dir` (Playwright) | You want to sign in once in the Optics browser and keep the sign-in for later runs. | A folder that stays between runs. |

Set up the browser one time. The command registers the Optics Chrome Bridge with each browser that it finds and opens the browser. It puts the address of the extensions page on your clipboard and tells you which folder to load there:

```shell
$ optics chrome setup
```

Then enable the driver and its element source. They need no Playwright install:

```yaml title="config.yaml"
driver_sources:
  - chrome:
      enabled: true
      capabilities:
        profile: Work                        # optional, a selector from `optics chrome status`

elements_sources:
  - chrome_screen:
      enabled: true
```

The `browser_profile` sample starts signed in to GitHub this way: `optics init gh --template browser_profile`.

`optics chrome status` lists each profile, its state and the selector to use as `profile`: the name of the profile, its directory, its account email or the label that you set in the toolbar popup of the extension. The selector that it shows names only that profile. When two browsers have a profile of the same name, set `browser` too. Without `profile`, the run uses the default browser, which you choose with `optics chrome default <selector>` or in the popup. A `profile` that Optics does not know stops the run with [E0501](/docs/reference/errors#e05-files-and-config) and lists the selectors. Optics never uses another profile in its place.

`Launch App` with a URL opens a tab for the run. At the end, Optics closes only the tabs that it opened. `Launch App` without a URL uses the tab that you have in front and leaves it open.

The toolbar badge of the extension shows `ON` when Optics is connected and `RUN` while a command runs. To pause Optics for a profile, clear **Allow Optics to control this profile** in the popup. A pause also ends the dialog answers that `Handle Dialogs` set.

:::note
A press that must open a new window needs a real click. Set `trusted_input: true` in the capabilities of the driver. See the [Chrome capabilities](/docs/reference/config#chrome-capabilities).
:::

The `chrome` driver runs on the computer that has the browser. `optics serve` and `optics mcp --transport http` refuse it, and no session API accepts `user_data_dir`. A local `optics mcp` on stdio lists the browsers in the `optics://browser-profiles` resource. See [MCP server reference](/docs/reference/mcp).

To keep a sign-in between Playwright runs, set `user_data_dir` to a folder, for example `~/optics-browser`. Sign in once in the window that opens. A path that starts with `./` is relative to the project folder and must exist. `user_data_dir` applies to a browser that Optics starts: with a remote `url` or with `storage_state`, the run stops with E0501.

## Use a remote browser

Set `url` to a browser's endpoint, and Optics connects to that browser instead of starting one. You do not need to download a browser.

```yaml title="config.yaml"
driver_sources:
  - playwright:
      enabled: true
      url: "wss://grid.example.com/session"
      capabilities:
        protocol: cdp                 # or playwright
        headers:
          Authorization: Bearer ${GRID_TOKEN}
```

| `protocol` | Connects to |
|---|---|
| `cdp` (default) | A Chrome DevTools Protocol endpoint, such as Browserless or Chrome started with `--remote-debugging-port=9222` (`url: "http://127.0.0.1:9222"`). Chromium only. |
| `playwright` | A Playwright server, such as `npx playwright run-server`, BrowserStack or LambdaTest. The server's Playwright version must match. |

`cdp` uses Playwright's `connect_over_cdp` and takes a `ws://`, `wss://` or `http://` url (for `/json/version` discovery). `playwright` uses Playwright's `connect` and works with any `browser`. Use the protocol that the provider documents for `connect_over_cdp` or `connect`. A `/playwright` path in a url does not by itself mean the `playwright` protocol, and a wrong protocol shows as a connect timeout.

Put what the provider needs, such as a browser version, an OS or session options, in the query string of the url, as the provider documents it. This is often URL-encoded JSON, for example `wss://grid.example.com/session?options=%7B%22browserVersion%22%3A%22latest%22%7D`. Put credentials in `headers` or in the url:

| Remote browser | `url` | `protocol` | Credentials |
|---|---|---|---|
| Chrome started with `--remote-debugging-port=9222 --user-data-dir=<dir>` | `http://127.0.0.1:9222` | `cdp` | None, or the profile's own sign-ins with `context: existing` |
| A CDP grid that takes a token in the query, such as Browserless | `wss://<host>?token=${GRID_TOKEN}` | `cdp` | In the url |
| A CDP grid that takes headers | `wss://<host>/<path>` | `cdp` | `headers` |
| A Playwright server or grid, such as `npx playwright run-server` | `ws://<host>:<port>/` | `playwright` | `headers`, if any |
| A Playwright grid with capabilities in the query, such as BrowserStack (`caps=`) or LambdaTest (`capabilities=`) | `wss://<host>/playwright?caps=<URL-encoded JSON with ${USER} and ${ACCESS_KEY}>` | `playwright` | In the capabilities JSON |

Check the docs of each provider for its current endpoint and options.

`${NAME}` in `url` or in a header is read from that environment variable when the browser starts, so your credentials stay out of the suite. Optics puts in the value as it is, so in a URL-encoded query write the reference itself without encoding. If the variable is not set or is empty, the run stops and names it. The log shows only the host of the url, and connect errors mask secret values and the path and query of the url. `Close And Terminate App`, or the end of the run, closes the connection, which ends the session at the provider.

Optics opens a new context in the remote browser, with the configured `viewport`. Set `context: existing` to use the browser's own context and its open tab instead. Use it when a provider documents `browser.contexts[0]` because its session settings or recording are there, when a browser cannot make new contexts, or to use a profile that is signed in. The page then keeps the browser's own window size, Optics does not apply `viewport`, and at the end of the run Optics disconnects without closing the tabs of that context.

## Dialogs, files, downloads and tabs

Playwright dismisses alert, confirm and prompt dialogs until a test uses [Handle Dialogs](/docs/reference/keywords/actions#handle-dialogs). [Upload File](/docs/reference/keywords/actions#upload-file) gives files to a file field or a file chooser, and [Wait For Download](/docs/reference/keywords/actions#wait-for-download) saves a download in `execution_output/downloads`:

```csv title="modules/modules.csv"
module_name,module_step,param_1,param_2
Profile,Upload File,Photo,test_data/me.png
Export,Press Element,Download CSV
Export,Wait For Download,orders.csv,10
Help,Press Element,Help
Help,Switch Window,Help center
Help,Close Window
```

When a page opens a tab, the session follows it. [Switch Window](/docs/reference/keywords/app#switch-window) goes to a tab by its title.

## Timeouts

All values are in milliseconds, under `capabilities`:

| Capability | Default | Limits |
|---|---|---|
| `element_timeout_ms` | `10000` | The wait for an element before an action |
| `navigation_timeout_ms` | `60000` | Page loads from Launch App and Go Back |
| `settle_timeout_ms` | `3000` | The wait for the page to stop changes before Optics reads it. `0` turns it off. |
| `connect_timeout_ms` | `90000` | The connection to a remote browser |
| `action_timeout_ms` | `15000` | Each other browser call, such as a key press or a screenshot |

`navigation_wait_until` sets the load event that a page load waits for: `domcontentloaded` (default), `load`, `networkidle` or `commit`.

## Run in CI without a screen

With Playwright, set `headless: true`. With Selenium in Docker, the browser runs inside the container, so the CI machine needs no display. To run Chrome headless on a Grid, pass Chrome's own arguments in `goog:chromeOptions`. Optics adds them to its own. In a Linux container or in CI, add `--no-sandbox` and `--disable-dev-shm-usage`:

```yaml title="config.yaml"
driver_sources:
  - selenium:
      enabled: true
      url: "http://localhost:4444/wd/hub"
      capabilities:
        browserName: chrome
        goog:chromeOptions:
          args: ["--headless=new", "--no-sandbox", "--disable-dev-shm-usage"]
```

[Run tests in CI](/docs/run/ci) covers the rest of the CI setup.

## If it isn't working

- **The Playwright browser isn't installed.** Run `optics setup --install playwright` again. `optics doctor` shows a ✅ for `playwright browser` once Chromium is downloaded.
- **"Selenium capabilities not found in config".** Add `browserName: chrome` or `browserName: firefox` under `capabilities`.
- **"Cannot start" with "No Selenium/WebDriver server reachable".** Start the server, and check that `url` points to it.
- **Swipe fails on Selenium.** Selenium has no Swipe. Use Scroll, which moves one screen in any direction.
- **A step acts before the page loads.** Selenium actions do not wait. Put `Assert Presence` on something from the new page before you act on it.
- **"Unknown device".** The `device` name is not a Playwright device. Copy the name exactly, with its capitals and spaces.
- **A connect timeout with a remote browser.** The `protocol` does not match the provider. Try the other value.

## See also

- [Test mobile websites](/docs/platforms/mobile-web)
- [Write your first test](/docs/get-started/first-test)
- [Define elements](/docs/elements/define)
- [Run tests in CI](/docs/run/ci)
- [Actions reference](/docs/reference/keywords/actions)
- [config.yaml reference](/docs/reference/config)
