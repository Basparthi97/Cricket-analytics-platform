# How to Connect Live Cricket Match

## Option 1: YouTube Live Stream (Recommended)

1. **Find a live cricket match on YouTube**
2. **Get the embed URL**:
   - Click "Share" button on the video
   - Click "Embed"
   - Copy the URL from `src="..."` in the iframe code
   - Example: `https://www.youtube.com/embed/VIDEO_ID`

3. **Paste in the app**:
   - Paste the URL in the input field in the video panel
   - The video will load automatically

### Example YouTube Embed URLs:
```
https://www.youtube.com/embed/dQw4w9WgXcQ
https://www.youtube.com/embed/VIDEO_ID?autoplay=1
```

## Option 2: Other Streaming Platforms

### Twitch
```
https://player.twitch.tv/?channel=CHANNEL_NAME&parent=localhost
```

### Facebook Live
```
https://www.facebook.com/plugins/video.php?href=VIDEO_URL
```

### Custom Stream (HLS/RTMP)
For custom streams, you may need to use a video player library like:
- Video.js
- HLS.js
- Plyr

## Option 3: Local Video File

If you have a recorded match:
1. Place the video file in `frontend/public/videos/`
2. Use the URL: `/videos/your-match.mp4`

## Testing with Sample Cricket Videos

You can test with cricket highlights or replays:
1. Search YouTube for "cricket live" or "cricket highlights"
2. Use any public cricket video's embed URL
3. Paste it in the application

## Important Notes

- **CORS Issues**: Some streaming platforms may block embedding. YouTube generally works well.
- **Autoplay**: Add `?autoplay=1` to the URL for automatic playback
- **Local Development**: When using localhost, some platforms require you to add `&parent=localhost` to the URL

## Example Working URLs

```
# IPL Highlights (Example)
https://www.youtube.com/embed/SAMPLE_VIDEO_ID

# Cricket World Cup (Example)  
https://www.youtube.com/embed/SAMPLE_VIDEO_ID?autoplay=1

# With parent parameter for localhost
https://player.twitch.tv/?channel=cricket&parent=localhost
```

## Troubleshooting

**Video not loading?**
- Check if the URL is an embed URL (not a regular watch URL)
- Ensure the stream allows embedding
- Try adding `?autoplay=1` or `&parent=localhost`
- Check browser console for CORS errors

**Black screen?**
- The stream might have ended
- The video might require authentication
- Try a different source
