"""Takes pictures of the Birch app on optics-framework.org/playground, the way appium_screenshot does on a phone."""
import cv2

from optics_framework.common.elementsource_interface import ElementSourceInterface
from optics_framework.engines.drivers import birch


class BirchScreenshot(ElementSourceInterface):
    REQUIRED_DRIVER_TYPE = "birch"

    def __init__(self, driver=None):
        self.driver = driver

    def capture(self):
        return cv2.from_page(birch.photograph())

    def locate(self, element, index=None):
        raise NotImplementedError("BirchScreenshot does not support locating elements.")

    def assert_elements(self, elements, timeout=30, rule="any"):
        raise NotImplementedError("BirchScreenshot does not support asserting elements.")

    def get_interactive_elements(self, filter_config=None, compact=False):
        raise NotImplementedError("BirchScreenshot does not support getting interactive elements.")
