"""Stands in for OpenCV, which the browser build of Optics leaves out. Screenshots work; image matching does not."""
import base64

import js
import numpy as np
from pyodide.ffi import to_js

COLOR_BGR2GRAY = 6
IMREAD_COLOR = 1
TYPES = {".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png"}


def from_page(picture) -> np.ndarray:
    """The page's RGBA ImageData as an OpenCV frame."""
    rgba = np.frombuffer(picture.data.to_bytes(), np.uint8).reshape(picture.height, picture.width, 4)
    return rgba[:, :, 2::-1].copy()


def imencode(extension, image, params=None):
    height, width = image.shape[:2]
    rgba = np.full((height, width, 4), 255, np.uint8)
    rgba[:, :, :3] = image[:, :, ::-1]
    encoded = js.OPTICS_PHOTO.encode(to_js(rgba.tobytes()), width, height, TYPES[extension.lower()])
    return True, np.frombuffer(base64.b64decode(str(encoded)), np.uint8)


def imwrite(path, image, params=None) -> bool:
    _, encoded = imencode(path[path.rindex("."):], image)
    with open(path, "wb") as f:
        f.write(encoded.tobytes())
    return True


def cvtColor(image, code):
    if code != COLOR_BGR2GRAY:
        raise NotImplementedError(f"cv2.cvtColor({code}) is not part of Optics in the browser.")
    return np.rint(image @ np.array([0.114, 0.587, 0.299])).astype(np.uint8)


def absdiff(a, b):
    return np.abs(a.astype(np.int16) - b).astype(np.uint8)


def rectangle(image, start, end, color, thickness=1):
    height, width = image.shape[:2]
    left, right = sorted((int(start[0]), int(end[0])))
    top, bottom = sorted((int(start[1]), int(end[1])))
    before, after = thickness // 2, thickness - thickness // 2

    def fill(x1, y1, x2, y2):
        image[max(y1, 0):min(max(y2, 0), height), max(x1, 0):min(max(x2, 0), width)] = color

    for y in (top, bottom):
        fill(left - before, y - before, right + after, y + after)
    for x in (left, right):
        fill(x - before, top - before, x + after, bottom + after)
    return image


def __getattr__(name):
    def missing(*args, **kwargs):
        raise NotImplementedError(f"cv2.{name}: image matching is not part of Optics in the browser.")
    return missing
