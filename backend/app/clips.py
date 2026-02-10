import subprocess
import os

def slice_clip(input_file, start_time, duration, output_name):
    """
    Slices a clip from a video file using FFmpeg.
    start_time: seconds from start
    duration: duration in seconds
    """
    output_dir = "uploads/clips"
    os.makedirs(output_dir, exist_ok=True)
    output_path = os.path.join(output_dir, output_name)
    
    # ffmpeg -ss [start] -i [input] -t [duration] -c copy [output]
    # Fast seek using -ss before -i
    command = [
        "ffmpeg", "-y",
        "-ss", str(max(0, start_time)),
        "-i", input_file,
        "-t", str(duration),
        "-c:v", "libx264", # Re-encode for better compatibility if needed, or 'copy' for speed
        "-preset", "veryfast",
        output_path
    ]
    
    try:
        subprocess.run(command, check=True, capture_output=True)
        return output_path
    except subprocess.CalledProcessError as e:
        print(f"Error slicing clip: {e.stderr.decode()}")
        return None
