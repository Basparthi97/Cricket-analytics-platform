from fastapi import FastAPI, Depends, HTTPException, UploadFile, File
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from typing import List, Optional
import models, schemas
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from datetime import datetime
import os
import shutil
from app.video_pipeline import VideoPipeline
from app.video_input import VideoInputManager
from app.webrtc import create_pc
from app.recording import recorder_instance
from app.clips import slice_clip
from pydantic import BaseModel

# Ensure uploads directory exists
UPLOAD_DIR = "uploads/videos"
os.makedirs(UPLOAD_DIR, exist_ok=True)

SQLALCHEMY_DATABASE_URL = "sqlite:///./cricket_analytics.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Cricket Analytics API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve video files
app.mount("/static", StaticFiles(directory="uploads"), name="static")

# Global pipeline instance
current_pipeline = VideoPipeline()

class WebRTCOffer(BaseModel):
    sdp: str
    type: str
    source: Optional[str] = "0"

class ClipRequest(BaseModel):
    match_id: int
    session_id: int
    start_time: float
    duration: float
    ball_id: int

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.post("/matches/", response_model=schemas.Match)
def create_match(match: schemas.MatchCreate, db: Session = Depends(get_db)):
    db_match = models.Match(**match.dict())
    db.add(db_match)
    db.commit()
    db.refresh(db_match)
    return db_match

@app.get("/matches/{match_id}/state", response_model=schemas.MatchState)
def get_match_state(match_id: int, db: Session = Depends(get_db)):
    match = db.query(models.Match).filter(models.Match.id == match_id).first()
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")
    
    events = db.query(models.BallEvent).filter(models.BallEvent.match_id == match_id).order_by(models.BallEvent.id).all()
    
    total_runs = sum([e.runs + e.extras for e in events])
    total_wickets = sum([1 for e in events if e.is_wicket])
    
    # Simple logic to determine current state (could be more complex)
    current_innings = 1
    if events:
        last_event = events[-1]
        current_over = last_event.over
        current_ball = last_event.ball
        # Determine striker/non-striker logic would go here in a real app
        striker = last_event.striker # Placeholder: assumes same striker if no rotation logic
        non_striker = last_event.non_striker
        bowler = last_event.bowler
        
        # very basic rotation logic simulation for demo
        if last_event.runs % 2 != 0:
            striker, non_striker = non_striker, striker
        if last_event.ball == 6:
             pass # Over end logic
             
    else:
        current_over = 0
        current_ball = 0
        striker = "Batter 1"
        non_striker = "Batter 2"
        bowler = "Bowler 1"
        
    recent_balls = []
    for e in events[-6:]:
        val = str(e.runs)
        if e.is_wicket: val = "W"
        elif e.extras_type: val = e.extras_type
        recent_balls.append(val)

    return schemas.MatchState(
        match_id=match_id,
        current_innings=current_innings,
        current_over=current_over,
        current_ball=current_ball,
        total_runs=total_runs,
        total_wickets=total_wickets,
        striker=striker,
        non_striker=non_striker,
        bowler=bowler,
        recent_balls=recent_balls
    )

@app.post("/ball-events/", response_model=schemas.BallEvent)
def create_ball_event(event: schemas.BallEventCreate, db: Session = Depends(get_db)):
    db_event = models.BallEvent(**event.dict())
    db.add(db_event)
    db.commit()
    db.refresh(db_event)
    return db_event

@app.get("/matches/", response_model=List[schemas.Match])
def get_all_matches(db: Session = Depends(get_db)):
    """Retrieve all matches from the database"""
    matches = db.query(models.Match).all()
    return matches

@app.get("/matches/{match_id}/balls")
def get_match_balls(match_id: int, db: Session = Depends(get_db)):
    """Get all ball events for a specific match"""
    match = db.query(models.Match).filter(models.Match.id == match_id).first()
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")
    
    balls = db.query(models.BallEvent).filter(
        models.BallEvent.match_id == match_id
    ).order_by(models.BallEvent.id).all()
    
    return {
        "match_id": match_id,
        "total_balls": len(balls),
        "balls": balls
    }

@app.get("/stats")
def get_database_stats(db: Session = Depends(get_db)):
    """Get overall database statistics"""
    total_matches = db.query(models.Match).count()
    total_balls = db.query(models.BallEvent).count()
    
    return {
        "total_matches": total_matches,
        "total_balls": total_balls,
        "database_file": "cricket_analytics.db"
    }

@app.post("/video/start/", response_model=schemas.VideoSession)
def start_video_session(session: schemas.VideoSessionCreate, db: Session = Depends(get_db)):
    # Check if there is already an active session for this match
    active_session = db.query(models.VideoSession).filter(
        models.VideoSession.match_id == session.match_id,
        models.VideoSession.is_active == True
    ).first()
    if active_session:
        return active_session
    
    db_session = models.VideoSession(**session.dict())
    db.add(db_session)
    db.commit()
    db.refresh(db_session)
    return db_session

@app.post("/video/end/{session_id}", response_model=schemas.VideoSession)
def end_video_session(session_id: int, db: Session = Depends(get_db)):
    db_session = db.query(models.VideoSession).filter(models.VideoSession.id == session_id).first()
    if not db_session:
        raise HTTPException(status_code=404, detail="Session not found")
    if not db_session.is_active:
        raise HTTPException(status_code=400, detail="Session already ended")
    
    db_session.end_time = datetime.utcnow()
    db_session.is_active = False
    
    # Calculate duration
    duration = db_session.end_time - db_session.start_time
    db_session.duration_seconds = int(duration.total_seconds())
    
    db.commit()
    db.refresh(db_session)
    return db_session

@app.get("/video/active/{match_id}", response_model=Optional[schemas.VideoSession])
def get_active_session(match_id: int, db: Session = Depends(get_db)):
    session = db.query(models.VideoSession).filter(
        models.VideoSession.match_id == match_id,
        models.VideoSession.is_active == True
    ).first()
    return session

@app.post("/video/upload/{session_id}", response_model=schemas.VideoSession)
async def upload_video(session_id: int, file: UploadFile = File(...), db: Session = Depends(get_db)):
    db_session = db.query(models.VideoSession).filter(models.VideoSession.id == session_id).first()
    if not db_session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    file_extension = os.path.splitext(file.filename)[1]
    file_name = f"match_{db_session.match_id}_session_{session_id}{file_extension}"
    file_path = os.path.join(UPLOAD_DIR, file_name)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Update DB with relative path for frontend access
    db_session.video_file_path = f"/static/videos/{file_name}"
    db.commit()
    db.refresh(db_session)
    return db_session

@app.get("/video/devices")
def get_devices():
    return VideoInputManager.get_available_devices()

@app.post("/webrtc/offer")
async def webrtc_offer(offer: WebRTCOffer):
    current_pipeline.stop() # Reset if source changes or for fresh start
    current_pipeline.start(source=offer.source)
    
    sdp, pc = await create_pc(offer.sdp, current_pipeline)
    return {"sdp": sdp, "type": "answer"}

@app.post("/video/record/start/{match_id}")
def start_recording(match_id: int):
    if not current_pipeline.cap:
        current_pipeline.start()
    file_path = recorder_instance.start_recording(current_pipeline, match_id)
    return {"status": "recording", "file": file_path}

@app.post("/video/record/stop")
def stop_recording():
    file_path = recorder_instance.stop_recording()
    return {"status": "stopped", "file": file_path}

@app.post("/video/clip")
def create_clip(request: ClipRequest):
    # Retrieve the session file path
    # For now, use the current recording or a path from DB
    input_file = recorder_instance.current_file
    if not input_file:
        raise HTTPException(status_code=400, detail="No active recording session")
    
    output_name = f"match_{request.match_id}_ball_{request.ball_id}.mp4"
    clip_path = slice_clip(input_file, request.start_time, request.duration, output_name)
    
    if clip_path:
        return {"status": "success", "clip_path": f"/static/clips/{output_name}"}
    else:
        raise HTTPException(status_code=500, detail="Failed to create clip")
