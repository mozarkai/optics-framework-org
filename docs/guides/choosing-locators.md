---
title: Choose locators that last
nav: Choosing locators
summary: Pick the most reliable locator for each platform, order fallbacks in elements.csv, and test them before you save.
description: Practical guide to choosing and ordering Optics locators across web (Playwright and Selenium), Android, iOS, desktop apps, and vision-only screens.
level: Beginner
time: 7 min
---

A good locator stays green when layouts shift and makes failures easy to read. Optics lets every element in `test_data/elements.csv` carry several values, tried top to bottom, so you can pair one precise structural locator with a readable fallback.

This guide helps you pick the right first locator and fallback for each platform. [Define elements](/docs/elements/define) covers the full syntax, and [How Optics finds elements](/docs/elements/) explains the fallback order.

## Start with the order of reliability

Pick the highest item in this list that exists on your screen:

1. **A stable id or test attribute.** Fastest to look up and unaffected by wording or layout changes (`id=`, `data-testid=`, `@resource-id`, `@name`).
2. **A short XPath or Playwright semantic locator.** Targets the exact button or field by role, label or attribute (`//button[@id='login']`, `role=button[name="Sign in"]`, `label=Email`).
3. **Visible text.** Readable and survives layout redesigns, though wording changes break it (`Sign in`).
4. **A cropped image template.** Slowest and tied to visual styling; save it for icons, canvases, games and camera-only devices (`cart_icon.png`).

Keep structural locators above text, and text above images. Put a fallback second so a single changed id does not break the whole run.

## Pick by platform

| Platform | Best first choice | Reliable fallback | Watch out for |
|---|---|---|---|
| **Web (Playwright)** | `data-testid=`, `id=`, `role=`, `label=`, or XPath (`//button[@id='save']`) if sharing with Selenium | Visible text (`Sign in`) | Bare ids such as `user-name` are tried as text, label or placeholder; write `id=user-name`. |
| **Web (Selenium)** | XPath (`//input[@id='user-name']`) | Visible text or bare id (`user-name`) | CSS selectors and Playwright prefixes (`role=`, `label=`, `data-testid=`) do not work on Selenium. |
| **Mobile web & WebViews** | `css=` or DOM XPath via `appium_web` (`//button[@type='submit']`) | Visible text (`Sign in`) | Keep `appium_web` enabled in `config.yaml`. See [Mobile web](/docs/platforms/mobile-web). |
| **Android** | XPath on `@resource-id` or `@content-desc` (`//*[@resource-id='com.birch.shop:id/login']`) | Visible text (`Sign in`) | Elements scrolled out of view leave the UI tree unless `allowInvisibleElements` is set. |
| **iOS** | XPath on `@name` or `@label` (`//XCUIElementTypeButton[@name='Sign in']`) | Visible text (`Sign in`) | `XCUIElementType` values match by class and need `index=` when several appear. |
| **Desktop (macOS, Windows)** | XPath on `@id` (`//button[@id="AllClear"]`) | XPath on `@name` or visible text | Apps differ across OSs; add one column per OS when sharing one suite. |
| **Desktop (Linux)** | XPath on `@name` (`//button[@name="Save"]`) | Visible text (`Save`) | Accessibility trees on Linux have no `@id` attribute. |
| **Images, canvas, camera (`ble`)** | Visible text with OCR (`Sign in`, or `text_only:Sign in` to skip the UI tree) | Cropped `.png` template (`cart_icon.png`) | There is no UI tree on `ble` or inside a canvas, so XPath and CSS never match. |

### Share one suite across drivers or OSs

- **Playwright and Selenium:** Use XPath (`//input[@id='user-name']`) and visible text. Both drivers understand them the same way, so you can switch drivers without editing `elements.csv`. See [Locators for web pages](/docs/platforms/web#locators-for-web-pages).
- **macOS, Linux and Windows desktop apps:** Put one column per value on the same row—for example `Element_ID_text_area` and `Element_ID_web_area`—and Optics tries each non-empty cell in order. See [Find elements on desktop](/docs/platforms/desktop#find-elements).

## Structure `elements.csv` with fallbacks

Give important buttons and fields two values—one structural locator and one readable fallback—and leave image matching for elements that have neither:

```csv title="test_data/elements.csv"
Element_Name,Element_ID,Element_ID_fallback
email_field,//input[@id='email'],label=Email
sign_in,//button[@id='login'],Sign in
cart_icon,//*[@content-desc='Cart'],cart_icon.png
```

:::tip[Avoid brittle paths]
Skip deep positional XPaths such as `//div[3]/div[2]/button[1]`. Any added wrapper breaks them. Anchor the path on an id, test attribute, role or label instead.
:::

## Handle repeated or ambiguous elements

When more than one element on screen matches the same text or selector, narrow the match before adding a fragile XPath:

- **Prefer a parent or label in XPath** when an element has a unique section around it, or use Playwright's `role=button[name="Add to cart"]`.
- **Use `index=`** when you always want the Nth match from the top, counting from `0`:

  ```csv title="modules/modules.csv"
  module_name,module_step,param_1,param_2
  Add Second Product,Press Element,Add to cart,index=1
  ```

- **Use an area of interest** (`aoi_x`, `aoi_y`, `aoi_width`, `aoi_height`) when you know *where* on screen the element sits, such as a sticky footer button. That keeps working even when items above it change order. See [Search part of the screen](/docs/elements/area-of-interest).
- **Require exact text** with `strict_element_match: true` in `config.yaml` when partial matches such as `Pay` hitting `Payment` pick the wrong control. See [strict_element_match](/docs/reference/config#strict-element-match).

## Avoid common locator traps

:::mistake[Text that looks like XPath or CSS]
Optics guesses the kind of a value from how it starts or what characters it holds. Text starting with `/` or `(`, or text with `[...]` or `.com`, is read as XPath or CSS. Prefix it with `text=`—for example `text=(optional)` or `text=.com`.
:::

- **Do not rely on class names in checks.** `Assert Presence`, `Assert Visibility`, `Validate Element` and `Validate Screen` skip class names such as `android.widget.Switch` or `XCUIElementTypeSwitch`.
- **Keep `exact` text intentional on Playwright.** `text="Save"` matches only `Save`, whereas `text=Save` also matches `Save changes`.
- **Do not leave blank cells before `index=` or `aoi_*`.** Empty CSV cells are dropped, so positional values shift left. Name optional parameters explicitly (`index=1`, `aoi_y=75`).

## Find and verify locators before saving

:::steps
### Inspect the screen

- **Web:** Right-click the element in Chrome and choose **Inspect**.
- **Android and iOS:** Open the screen in [Appium Inspector](https://github.com/appium/appium-inspector).
- **Any platform:** Run `Capture Pagesource` in a quick module to write the full tree to `execution_output/page_sources_log.xml` (or `.html`), or run `Get Interactive Elements` to list clickable and editable controls.

### Test the locator live

Start [`optics live`](/docs/create/record) and run `assert_presence` or `press_element` against the value. The output tells you whether it matched and which strategy found it (such as `[Text]`).

### Check which value won after a run

If a step fails, open `execution_output/failed_steps_elements.json` to see what was on screen (including ready-to-copy `loc` locators on web pages). Turn on `file_log: true` when debugging fallbacks—if the primary locator keeps failing and the second one saves the step, update the primary value. See [Read the results](/docs/run/results).
:::

## See also

- [How Optics finds elements](/docs/elements/)
- [Define elements](/docs/elements/define)
- [Find elements by text and image](/docs/elements/text-and-images)
- [Search part of the screen](/docs/elements/area-of-interest)
- [Locators for web pages](/docs/platforms/web#locators-for-web-pages)

