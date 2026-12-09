"""Run the two Birch device projects with Optics and publish what Optics wrote, for /playground/devices.

Run it with a Python environment that has Optics from the main branch, with Playwright:

    <venv>/bin/python scripts/devices-run.py

It runs `optics execute birch-devices` (two shoppers in one test case) and
`optics execute birch-shoppers --on ava ben` (one suite on two devices at once) against
optics-framework.org/birch/, and writes site/runs/devices/ (screenshots as WebP and the raw
files) and site/runs/devices-run.js (the data the replay reads).
"""

import csv
import hashlib
import json
import platform
import re
import shutil
import subprocess
import sys
import tempfile
from datetime import datetime, timezone
from importlib.metadata import distribution, version
from pathlib import Path

import numpy as np
import yaml
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
OUT = SITE / "runs" / "devices"
OPTICS = Path(sys.executable).with_name("optics")
RUNS = [("turns", "birch-devices", []), ("pool", "birch-shoppers", ["--on", "ava", "ben"])]
SHOT = re.compile(r"^(\d{4}-\d\d-\d\dT\d\d-\d\d-\d\d)-(\d{6})-(?:pre_\w+|\w+_detection_result)\.jpg$")
LINE = re.compile(r'^\d\d:\d\d:\d\d (PASS|FAIL|ERROR) +keyword "(.+?)"(?: on (\w+))?')
SCREEN_HEIGHT = 840


def commit():
    """The commit of optics-framework this environment runs."""
    found = json.loads(distribution("optics-framework").read_text("direct_url.json") or "{}")
    if sha := found.get("vcs_info", {}).get("commit_id"):
        return sha
    folder = found.get("url", "").removeprefix("file://")
    return subprocess.run(["git", "-C", folder, "rev-parse", "HEAD"], capture_output=True, text=True, check=True).stdout.strip()


def execute(project, args, work):
    shutil.copytree(SITE / project, work / project)
    with open(work / project / "config.yaml", "a") as f:
        f.write("json_log: true\n")
    proc = subprocess.run([str(OPTICS), "execute", project, *args, "--output", "plain"], cwd=work, capture_output=True, text=True)
    return proc, work / project / "execution_output"


def final_events(events):
    last = {}
    for event in events:
        last[event["entity_id"]] = event
    return list(last.values())


def module_rows(project):
    rows = {}
    with open(SITE / project / "modules/modules.csv", newline="") as f:
        for cells in list(csv.reader(f))[1:]:
            rows.setdefault(cells[0], []).append([cell for cell in cells[1:] if cell])
    return rows


def keywords(events, rows):
    """Each keyword run with its test case, module, device and the suite row it came from."""
    by_parent, by_id = {}, {}
    for e in final_events(events):
        by_parent.setdefault(e["parent_id"], []).append(e)
        by_id[e["entity_id"]] = e
    out = []
    for module in (e for e in by_id.values() if e["entity_type"] == "module"):
        kws = [k for k in by_parent.get(module["entity_id"], []) if k["entity_type"] == "keyword"]
        want = [row[0] for row in rows[module["name"]][: len(kws)]]
        if [k["name"] for k in kws] != want:
            raise SystemExit(f"{module['name']}: ran {[k['name'] for k in kws]}, the suite has {want}")
        case = by_id[module["parent_id"]]
        out += [(case, module, kw, row) for kw, row in zip(kws, rows[module["name"]])]
    return out


def shot_time(m):
    return datetime.strptime(m[1] + m[2], "%Y-%m-%dT%H-%M-%S%f").timestamp()


def green_box(path):
    """The rectangle Optics drew on a detection screenshot, in the screenshot's own pixels."""
    b = np.asarray(Image.open(path).convert("RGB"), dtype=np.int16)
    ys, xs = np.nonzero((b[..., 1] > 200) & (b[..., 0] < 90) & (b[..., 2] < 90))
    return None if len(xs) < 20 else [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]


def webp(src, dest):
    dest.parent.mkdir(parents=True, exist_ok=True)
    image = Image.open(src).convert("RGB")
    scale = SCREEN_HEIGHT / image.height
    image.resize((round(image.width * scale), SCREEN_HEIGHT), Image.LANCZOS).save(dest, "WEBP", quality=74, method=6)
    digest = hashlib.sha256(dest.read_bytes()).hexdigest()[:10]
    return f"runs/devices/{dest.parent.name}/{dest.name}?v={digest}", scale


def attach(steps, folders, folder):
    """Give each step the screenshots Optics took while it ran; every screenshot belongs to one step."""
    for src in folders:
        for path in sorted(src.glob("*.jpg")):
            if not (m := SHOT.match(path.name)):
                continue
            t = shot_time(m)
            owners = [s for s in steps if s["t0"] - 0.005 <= t <= s["t1"] + 0.005 and (len(folders) == 1 or s["device"] == src.name)]
            inside = [s for s in owners if s["t0"] <= t <= s["t1"]]
            if len(inside) == 1:
                owners = inside
            if len(owners) != 1:
                raise SystemExit(f"{path.name} falls in {len(owners)} steps")
            step, kind = owners[0], "found" if "detection_result" in path.name else "pre"
            if kind in step:
                continue
            step[kind], scale = webp(path, folder / f"{step['n']:02d}-{kind}.webp")
            if kind == "found" and (box := green_box(path)):
                step["box"] = [round(v * scale) for v in box]


def screen(src, folder, pattern, name):
    files = sorted(src.glob(pattern))
    return webp(files[-1], folder / name)[0] if files else None


def local(text, work):
    """Text with the temporary run folder left out of its paths."""
    for folder in (work.resolve(), work):
        text = text.replace(f"{folder}/", "")
    return text


def plain(stdout, steps, work):
    """The lines the run printed, each with the step it belongs to: the next keyword that ends."""
    queues = {}
    for s in steps:
        queues.setdefault((s["keyword"], s["device"]), []).append(s["n"])
    lines, pending = [], []
    for text in stdout.rstrip().splitlines():
        text = local(text, work)
        pending.append(text)
        if m := LINE.match(text):
            n = queues[(m[2], m[3] or "")].pop(0)
            lines += [{"text": t, "step": n} for t in pending]
            pending = []
    return lines + [{"text": t, "step": len(steps)} for t in pending]


def devices(project):
    config = yaml.safe_load((SITE / project / "config.yaml").read_text())
    out = {}
    for name, entry in config["devices"].items():
        drivers = entry.get("driver_sources") or config["driver_sources"]
        caps = next(iter(drivers[0].values()))["capabilities"]
        out[name] = {"label": caps.get("device", caps.get("browser")), "values": entry.get("values", {})}
    return out


def record(run_id, project, args, work):
    proc, src = execute(project, args, work)
    folder = OUT / run_id
    shutil.rmtree(folder, ignore_errors=True)
    folder.mkdir(parents=True)
    pool = bool(args)
    folders = [src / d for d in args[1:]] if pool else [src]
    rows = module_rows(project)
    events = [e for f in folders for e in json.loads((f / "logs.json").read_text())]
    ran = keywords(events, rows)
    t_start = min(kw["start_time"] for _, _, kw, _ in ran)
    steps = []
    for case, module, kw, row in sorted(ran, key=lambda r: r[2]["end_time"]):
        stored = json.loads(kw["extra"].get("stored") or "{}")
        steps.append({
            "n": len(steps), "device": kw["extra"].get("device", ""), "case": case["name"], "module": module["name"],
            "keyword": kw["name"], "args": row[1:], "status": kw["status"], "message": kw["message"] or None,
            "at": round(kw["start_time"] - t_start, 3), "elapsed": round(kw["elapsed"] or 0, 3), "stored": stored,
            "t0": kw["start_time"], "t1": kw["end_time"],
        })
    attach(steps, folders, folder)
    for s in steps:
        del s["t0"], s["t1"]
    names = list(devices(project))
    sizes = {s["device"]: Image.open(OUT / s["found"].split("?")[0].removeprefix("runs/devices/")).size for s in steps if "found" in s}
    files = []
    for f in folders:
        prefix = f"{f.name}-" if pool else ""
        for name in ("junit_output.xml", "logs.json"):
            shutil.copy(f / name, folder / f"{prefix}{name}")
            files.append(f"{prefix}{name}")
    (folder / "terminal.txt").write_text(local(proc.stdout, work))
    files.append("terminal.txt")
    return {
        "id": run_id, "project": project, "command": " ".join(["optics", "execute", project, *args]), "exit": proc.returncode,
        "date": datetime.now(timezone.utc).date().isoformat(), "devices": {d: {**v, "size": sizes[d]} for d, v in devices(project).items()}, "steps": steps,
        "lines": plain(proc.stdout, steps, work), "files": files,
        "end": {d: screen(src / d if pool else src, folder, f"*end_of_run_{d}.jpg", f"end-{d}.webp") for d in names},
        "failure": {d: shot for d in names if (shot := screen(src / d if pool else src, folder, f"*failure_*_{d}.jpg", f"failure-{d}.webp"))},
    }


def main():
    with tempfile.TemporaryDirectory() as tmp:
        runs = [record(run_id, project, args, Path(tmp)) for run_id, project, args in RUNS]
    data = {
        "optics": version("optics-framework"), "commit": commit(), "playwright": version("playwright"),
        "platform": f"{ {'Darwin': 'macOS'}.get(platform.system(), platform.system())} {platform.machine()}",
        "suites": {p: {f: (SITE / p / f).read_text() for f in ("config.yaml", "test_cases/test_cases.csv", "modules/modules.csv", "test_data/elements.csv")} for _, p, _ in RUNS},
        "runs": runs,
    }
    (SITE / "runs" / "devices-run.js").write_text("window.DEVICES_RUN = " + json.dumps(data, indent=1, ensure_ascii=False) + ";\n")
    for r in runs:
        print(f"{r['project']}: exit {r['exit']}, {len(r['steps'])} steps")


if __name__ == "__main__":
    main()
