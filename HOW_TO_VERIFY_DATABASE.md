# How to Verify Database Storage

This guide explains multiple ways to verify that your cricket ball-by-ball data is being stored in the database.

## Method 1: Using the Built-in Database Viewer (Easiest) ✅

The app now has a **built-in database viewer** at the bottom of the screen!

### Steps:
1. **Run your app** (frontend and backend must be running)
2. **Look at the bottom of the screen** - you'll see a gray bar that says "📊 Database Viewer"
3. **Click the bar** to expand it
4. **You'll see**:
   - Total matches and balls stored
   - A table showing all ball events with details
   - Refresh button to reload data

### Features:
- **Real-time stats**: Shows total matches and balls
- **Detailed table**: Over.Ball, Runs, Wickets, Extras, Players, Shot details
- **Auto-refresh**: Click refresh after submitting balls
- **Collapsible**: Minimize when not needed

---

## Method 2: Using FastAPI Interactive Docs 🚀

FastAPI provides automatic interactive API documentation.

### Steps:
1. **Make sure backend is running** (`run_backend.bat`)
2. **Open your browser** and go to: `http://localhost:8000/docs`
3. **You'll see all API endpoints**

### Try these endpoints:

#### Get Database Statistics
1. Find **GET /stats** endpoint
2. Click "Try it out"
3. Click "Execute"
4. See total matches and balls

#### Get All Matches
1. Find **GET /matches/** endpoint
2. Click "Try it out"
3. Click "Execute"
4. See all matches in the database

#### Get Balls for a Match
1. Find **GET /matches/{match_id}/balls** endpoint
2. Click "Try it out"
3. Enter match ID (usually `1`)
4. Click "Execute"
5. See all ball events for that match

---

## Method 3: Direct Database Access (Advanced) 🔧

The database file is stored at: `backend/cricket_analytics.db`

### Using DB Browser for SQLite:
1. **Download** [DB Browser for SQLite](https://sqlitebrowser.org/)
2. **Install** and open it
3. **Open Database** → Navigate to `backend/cricket_analytics.db`
4. **Browse Data** tab → Select `ball_events` table
5. **See all stored data**

### Using Command Line:
```bash
cd backend
sqlite3 cricket_analytics.db

# View all tables
.tables

# View ball events
SELECT * FROM ball_events;

# Count total balls
SELECT COUNT(*) FROM ball_events;

# Exit
.quit
```

---

## Method 4: Using curl or Postman (Developer) 💻

### Get Stats:
```bash
curl http://localhost:8000/stats
```

### Get All Matches:
```bash
curl http://localhost:8000/matches/
```

### Get Balls for Match 1:
```bash
curl http://localhost:8000/matches/1/balls
```

---

## Verification Checklist ✓

After submitting a few balls, verify:

- [ ] Database viewer shows increasing ball count
- [ ] Table displays all submitted balls
- [ ] `/stats` endpoint returns correct counts
- [ ] `/matches/1/balls` shows all ball details
- [ ] Data persists after restarting the app
- [ ] `cricket_analytics.db` file exists in `backend/` folder

---

## Troubleshooting

### "No balls recorded yet"
- Make sure backend is running
- Submit at least one ball using the scoring controls
- Click refresh in the database viewer

### "Error fetching data"
- Check that backend is running on `http://localhost:8000`
- Check browser console for errors
- Verify the database file exists

### Data not persisting
- Check that `cricket_analytics.db` file exists in `backend/` folder
- Ensure you're not deleting the database file
- Check backend logs for errors

---

## Database Schema

### Tables:
1. **matches** - Match information (teams, venue, date)
2. **ball_events** - Ball-by-ball data (runs, wickets, analytics)

### Key Fields in ball_events:
- `match_id` - Links to match
- `innings`, `over`, `ball` - Ball identifier
- `striker`, `bowler` - Players
- `runs`, `extras`, `is_wicket` - Scoring
- `shot_type`, `bowling_line`, `bowling_length` - Analytics
- `pitch_x`, `pitch_y` - Pitch map coordinates
- `timestamp` - When recorded

---

## Quick Test

1. **Submit 3-4 balls** using the scoring controls
2. **Click the database viewer** at the bottom
3. **You should see** all your balls in the table
4. **Refresh the page** - data should still be there!

✅ If you see your data, everything is working correctly!
