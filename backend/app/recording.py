import cv2
import threading
import time
import os
from datetime import datetime

class VideoRecorder:
    def __init__(self, output_dir="uploads/sessions"):
        self.output_dir = output_dir
        os.makedirs(output_dir, exist_ok=True)
        self.is_recording = False
        self.writer = None
        self.thread = None
        self.current_file = None

    def start_recording(self, pipeline, match_id):
        if self.is_recording:
            return
        
        self.is_recording = True
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        self.current_file = os.path.join(self.output_dir, f"match_{match_id}_{timestamp}.mp4")
        
        # Use H264 via XVID or mp4v if H264 is not available/configured in CV2
        fourcc = cv2.VideoWriter_fourcc(*'mp4v') 
        self.writer = cv2.VideoWriter(self.current_file, fourcc, 30.0, (1280, 720))
        
        self.thread = threading.Thread(target=self._record_loop, args=(pipeline,))
        self.thread.start()
        return self.current_file

    def _record_loop(self, pipeline):
        print(f"Starting backend recording to {self.current_file}")
        frames_written = 0
        while self.is_recording:
            frame = pipeline.get_frame()
            if frame is not None:
                try:
                    self.writer.write(frame)
                    frames_written += 1
                except Exception as e:
                    print(f"Error writing frame: {e}")
                    break
            else:
                # If we get too many consecutive None, source might be dead
                time.sleep(0.01)
            
            # Basic sleep to match ~30fps
            time.sleep(0.03)
        print(f"Backend recording stopped. Total frames: {frames_written}")

    def stop_recording(self):
        self.is_recording = False
        if self.thread:
            self.thread.join()
        if self.writer:
            self.writer.release()
        return self.current_file

recorder_instance = VideoRecorder()
