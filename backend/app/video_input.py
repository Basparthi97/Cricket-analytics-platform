import cv2
import subprocess
import os
import threading
from typing import List, Dict
import numpy as np
from .video_pipeline import list_video_devices, list_yuan_devices

class VideoInputManager:
    """
    Manages video device detection and provides a clean interface for the API.
    Separates the device discovery logic from the streaming pipeline.
    """
    
    @staticmethod
    def get_available_devices() -> List[Dict[str, str]]:
        """
        Lists all available capture devices (UVC, Yuan, etc.)
        """
        return list_video_devices()

    @staticmethod
    def get_device_info(device_id: str) -> Dict[str, str]:
        """
        Returns detailed info about a specific device.
        """
        devices = VideoInputManager.get_available_devices()
        for dev in devices:
            if dev['id'] == device_id:
                return dev
        return {"id": device_id, "name": "Unknown Device"}

def detect_uvc_devices() -> List[Dict[str, str]]:
    """
    Specifically looks for generic UVC/USB devices.
    Modern Magewell and Yuan devices often appear as UVC.
    """
    devices = []
    # In Windows, we use DirectShow (CAP_DSHOW)
    for i in range(10):
        cap = cv2.VideoCapture(i, cv2.CAP_DSHOW)
        if cap.isOpened():
            # We don't necessarily need to read a frame just to detect its presence,
            # but it helps verify the device isn't busy.
            ret, _ = cap.read()
            if ret:
                devices.append({"id": str(i), "name": f"UVC Camera {i}"})
            cap.release()
    return devices
