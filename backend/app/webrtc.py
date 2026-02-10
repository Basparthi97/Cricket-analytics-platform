from aiortc import MediaStreamTrack, RTCPeerConnection, RTCSessionDescription
from aiortc.contrib.media import MediaPlayer, MediaRelay
import av
import fractions
import time
import asyncio

class VideoStreamTrack(MediaStreamTrack):
    """
    A video stream track that yields frames from OpenCV.
    """
    kind = "video"

    def __init__(self, pipeline):
        super().__init__()
        self.pipeline = pipeline
        self.relay = MediaRelay()

    async def recv(self):
        timestamp, video_timestamp = self._get_pts()
        
        frame = self.pipeline.get_frame()
        if frame is None:
            # Wait a bit if no frame
            await asyncio.sleep(0.01)
            # Return a dummy or wait? For now, we need to return a frame
            # In a real app, handle camera disconnects
            return None

        # Convert OpenCV BGR to PyAV VideoFrame
        new_frame = av.VideoFrame.from_ndarray(frame, format="bgr24")
        new_frame.pts = timestamp
        new_frame.time_base = video_timestamp
        
        return new_frame

    def _get_pts(self):
        if not hasattr(self, "_start_time"):
            self._start_time = time.time()
        
        timestamp = int((time.time() - self._start_time) * 90000)
        return timestamp, fractions.Fraction(1, 90000)

async def create_pc(offer_sdp, pipeline):
    pc = RTCPeerConnection()
    
    @pc.on("connectionstatechange")
    async def on_connectionstatechange():
        print(f"Connection state is {pc.connectionState}")
        if pc.connectionState == "failed":
            await pc.close()

    # Create video track from pipeline
    video_track = VideoStreamTrack(pipeline)
    pc.addTrack(video_track)

    # Set remote description
    offer = RTCSessionDescription(sdp=offer_sdp, type="offer")
    await pc.setRemoteDescription(offer)

    # Create answer
    answer = await pc.createAnswer()
    await pc.setLocalDescription(answer)

    return pc.localDescription.sdp, pc
