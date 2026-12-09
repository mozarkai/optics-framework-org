"""Readers of the files an Optics run writes, shared by the scripts that publish real runs."""

import numpy as np
from PIL import Image


def final_events(events):
    """The last event of each entity, in the order the entities started."""
    last = {}
    for event in events:
        last[event["entity_id"]] = event
    return list(last.values())


def green_box(path):
    """The rectangle Optics drew on a detection screenshot, from its pure green pixels."""
    b = np.asarray(Image.open(path).convert("RGB"), dtype=np.int16)
    ys, xs = np.nonzero((b[..., 1] > 200) & (b[..., 0] < 90) & (b[..., 2] < 90))
    return None if len(xs) < 20 else [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
