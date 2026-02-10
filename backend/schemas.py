from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class BallEventBase(BaseModel):
    match_id: int
    innings: int
    over: int
    ball: int
    striker: str
    non_striker: str
    bowler: str
    runs: int
    extras: int
    extras_type: Optional[str] = None
    is_wicket: bool
    dismissal_type: Optional[str] = None
    footwork: Optional[str] = None
    shot_type: Optional[str] = None
    shot_intent: Optional[str] = None
    bowling_line: Optional[str] = None
    bowling_length: Optional[str] = None
    pace_type: Optional[str] = None
    pitch_x: Optional[float] = None
    pitch_y: Optional[float] = None
    wagon_angle: Optional[float] = None
    wagon_distance: Optional[float] = None

class BallEventCreate(BallEventBase):
    pass

class BallEvent(BallEventBase):
    id: int
    timestamp: datetime

    class Config:
        orm_mode = True

class MatchBase(BaseModel):
    team_home: str
    team_away: str
    venue: str
    overs_limit: int = 20

class MatchCreate(MatchBase):
    pass

class Match(MatchBase):
    id: int
    date: datetime
    events: List[BallEvent] = []

    class Config:
        orm_mode = True

class MatchState(BaseModel):
    match_id: int
    current_innings: int
    current_over: int
    current_ball: int
    total_runs: int
    total_wickets: int
    striker: str
    non_striker: str
    bowler: str
    recent_balls: List[str] # e.g. ["1", "4", "W"]

class VideoSessionBase(BaseModel):
    match_id: int

class VideoSessionCreate(VideoSessionBase):
    pass

class VideoSession(VideoSessionBase):
    id: int
    start_time: datetime
    end_time: Optional[datetime] = None
    duration_seconds: Optional[int] = None
    video_file_path: Optional[str] = None
    is_active: bool

    class Config:
        orm_mode = True
