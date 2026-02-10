import cv2
import os
import subprocess
import threading
import numpy as np
import time

def list_yuan_devices():
    """
    List available Yuan High-Tech devices using FFmpeg DirectShow.
    """
    try:
        # On Windows, Yuan cards typically use DirectShow
        cmd = ["ffmpeg", "-f", "dshow", "-list_devices", "true", "-i", "dummy"]
        result = subprocess.run(cmd, stderr=subprocess.PIPE, stdout=subprocess.PIPE, text=True, timeout=5)
        
        devices = []
        lines = result.stderr.split('\n')
        
        # Look for video devices starting with "Yuan" or "SC" (common for Yuan)
        video_section = False
        for line in lines:
            if "DirectShow video devices" in line:
                video_section = True
                continue
            if "DirectShow audio devices" in line:
                break
                
            if video_section and '  "' in line:
                try:
                    name = line.split('"')[1]
                    if "Yuan" in name or "SC542" in name or "SC510" in name:
                        # Use the "video=NAME" format for dshow
                        devices.append({"id": f"video={name}", "name": f"Yuan: {name}"})
                except IndexError:
                    continue
        return devices
    except Exception as e:
        print(f"Error listing Yuan devices: {e}")
        return []

def list_video_devices():
    """
    List available video capture devices (OpenCV + Yuan).
    """
    devices = []
    # 1. Get Yuan devices
    yuan_devices = list_yuan_devices()
    devices.extend(yuan_devices)
    
    # Track used IDs
    used_ids = {d['id'] for d in yuan_devices}

    # 2. Get OpenCV devices (standard USB/UVC)
    # Check more indices and use a slightly more robust check
    for i in range(8):
        str_i = str(i)
        if str_i in used_ids:
            continue
            
        cap = cv2.VideoCapture(i, cv2.CAP_DSHOW)
        if cap.isOpened():
            # Verify we can actually get frames
            ret, _ = cap.read()
            if ret:
                devices.append({"id": str_i, "name": f"USB/HDMI Camera {i}"})
            cap.release()
    return devices

class VideoPipeline:
    def __init__(self, source="0"):
        self.source = source
        self.cap = None
        self.ffmpeg_process = None
        self.last_frame = None
        self.running = False
        self._lock = threading.Lock()

    def start(self, source=None):
        if source is not None:
            self.source = str(source)
        
        self.stop()
        self.running = True

        # Check if source is a Yuan device (standardized ID starts with video=)
        is_yuan = "video=" in self.source

        if is_yuan:
            self._start_ffmpeg_capture()
        else:
            self._start_opencv_capture()

    def _start_opencv_capture(self):
        # If source is a file path
        if os.path.exists(self.source):
            self.cap = cv2.VideoCapture(self.source)
        else:
            try:
                src = int(self.source)
                self.cap = cv2.VideoCapture(src, cv2.CAP_DSHOW)
            except (ValueError, TypeError):
                self.cap = cv2.VideoCapture(self.source)

        if self.cap and self.cap.isOpened():
            if not os.path.exists(self.source):
                self.cap.set(cv2.CAP_PROP_FRAME_WIDTH, 1280)
                self.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 720)
                self.cap.set(cv2.CAP_PROP_FPS, 30)
            
            # Start a background thread to keep reading frames for low latency
            self.thread = threading.Thread(target=self._update_opencv, daemon=True)
            self.thread.start()

    def _start_ffmpeg_capture(self):
        # FFmpeg command to capture from Yuan (via dshow) and output raw bgr24 frames to stdout
        cmd = [
            "ffmpeg",
            "-f", "dshow",
            "-i", self.source,
            "-vf", "scale=1280:720",
            "-pix_fmt", "bgr24",
            "-vcodec", "rawvideo",
            "-an", "-sn",
            "-f", "image2pipe",
            "-"
        ]
        
        self.ffmpeg_process = subprocess.Popen(
            cmd, 
            stdout=subprocess.PIPE, 
            stderr=subprocess.DEVNULL, # Suppress stderr to keep logs clean
            bufsize=10**8
        )
        
        self.thread = threading.Thread(target=self._update_ffmpeg, daemon=True)
        self.thread.start()

    def _update_opencv(self):
        while self.running and self.cap and self.cap.isOpened():
            ret, frame = self.cap.read()
            if ret:
                with self._lock:
                    self.last_frame = frame
            elif os.path.exists(self.source):
                # Loop video files
                self.cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
            else:
                time.sleep(0.01)

    def _update_ffmpeg(self):
        # 1280 * 720 * 3 bytes for bgr24
        frame_size = 1280 * 720 * 3 
        while self.running and self.ffmpeg_process:
            raw_frame = self.ffmpeg_process.stdout.read(frame_size)
            if len(raw_frame) != frame_size:
                break
            
            frame = np.frombuffer(raw_frame, dtype=np.uint8).reshape((720, 1280, 3))
            with self._lock:
                self.last_frame = frame

    def get_frame(self):
        with self._lock:
            return self.last_frame

    def stop(self):
        self.running = False
        if hasattr(self, 'thread') and self.thread.is_alive():
            self.thread.join(timeout=1.0)
            
        if self.cap:
            self.cap.release()
            self.cap = None
            
        if self.ffmpeg_process:
            self.ffmpeg_process.terminate()
            self.ffmpeg_process = None
            
        self.last_frame = None
