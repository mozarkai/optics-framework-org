---
title: Export a session as a trajectory
nav: Trajectories
summary: Write the steps, results and screens of a session to an open agent-trace file, to study a failure or to train a model on your app.
level: Intermediate
time: 5 min
---

A trajectory is the full story of a session: what it was asked to do, each keyword it ran, whether that keyword passed, what it returned and the screen after it. Optics writes it as [ATIF](https://docs.harborframework.com/agents/atif) (Agent Trajectory Interchange Format), an open JSON format that agent viewers, datasets and training pipelines already read.

Use a trajectory to:

- study a failed session step by step, with the screen at each step;
- keep the sessions where an AI model drove your app, to see what it tried;
- build a dataset of real sessions on your own app, for evaluation or training.

Nothing leaves your computer. Optics keeps the trajectory in memory, screenshots too, and writes it only when you ask: `/export` in `optics live`, or `export_trajectory` in your config. It is not telemetry.

## What a trajectory holds

Each step has an `origin` in `extra`, so you can tell where it came from:

| Origin | Where the step came from | Screens |
|---|---|---|
| `typed` | A keyword you typed in `optics live` | A screenshot after each keyword, the most recent 100 |
| `natural_language` | An instruction in `optics live` AI mode (a `user` step), then each keyword the model ran | The screen as text rows |
| `mcp` | Each tool call of an `optics mcp` session | The screen as text rows |
| `self_heal` | A step that AI self-heal recovered: the failed step (a `user` step), each keyword the model chose, then why it stopped | The screenshot the model saw, in `optics live` or with `export_trajectory` |

A failed keyword is a step too, with `"ok": false` in `extra` and the error as its result. So is an action the model asked for that Optics could not run, such as a target that is not on the screen. The model's reason for a step is its `reasoning_content`.

## Export from optics live

Run your steps, then type `/export`:

```text
› launch_app https://birch.example/sign-in
› enter_text ${email_field} ava@example.com
› press_element "Sign in"
› /export
Exported 3 step(s) → birch-tests/traces/session_2026-12-04T10-12-03/trajectory.json
```

`/export <folder>` writes to that folder instead, relative to the project. You can export as often as you like: each export writes the whole session so far.

## Read it from an MCP session

The resource `optics://session/{session_id}/trajectory` returns the session as one ATIF document. It holds no screenshots, only the screen as text rows. It stays readable after the session ends, until the server stops; unlike the steps, it is never saved to disk. See [MCP server](/docs/reference/mcp).

## Keep the trajectory of AI self-heal

Set `export_trajectory: true` in [config.yaml](/docs/reference/config#export-trajectory) next to `ai_self_heal: true`:

```yaml
ai_self_heal: true
export_trajectory: true
```

After each heal, `optics execute` writes the trajectory of every heal so far to `execution_output/trajectory/`. A run that stops still keeps the heals before it stopped.

## The files

```tree
traces/session_2026-12-04T10-12-03/
├── trajectory.json     # the ATIF document
└── images/
    ├── step_1.png      # the screen after step 1
    └── step_2.png
```

A step with a screenshot refers to it by a path relative to `trajectory.json`:

```json
{
  "step_id": 2,
  "timestamp": "2026-12-04T10:12:05.120Z",
  "source": "agent",
  "message": "",
  "extra": {"origin": "typed", "ok": true},
  "tool_calls": [{"tool_call_id": "call_2", "function_name": "enter_text",
                  "arguments": {"element": "${email_field}", "text": "ava@example.com"}}],
  "observation": {"results": [{"source_call_id": "call_2", "content": [
    {"type": "text", "text": "PASS: strategy XPath"},
    {"type": "image", "source": {"media_type": "image/png", "path": "images/step_2.png"}}
  ]}]},
  "llm_call_count": 0
}
```

## Secrets

- Every value Optics knows is secret is written as `****`: a value typed into a secret field, a value marked with `@:`, and secret values in your elements. See [Hide sensitive values](/docs/advanced/variables#hide-sensitive-values).
- A screenshot cannot be masked. So after a step types a secret, the trajectory keeps no more screenshots of the session.
- A self-heal screenshot is the one Optics already sent to your model.

:::warning
A value that Optics does not know is secret is written as it is, and so is a secret shorter than 4 characters, as in the logs. Mark it with `@:` or keep it in a secret element before you share a trajectory.
:::

## Check a file

Harbor's validator checks the schema, the step order, that each result belongs to a call, and that each image exists:

```bash
pip install harbor
python -m harbor.utils.trajectory_validator traces/session_2026-12-04T10-12-03/trajectory.json
```
