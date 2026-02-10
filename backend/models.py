from sqlalchemy import Column, Integer, String, Boolean, DateTime, Float, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from datetime import datetime

Base = declarative_base()

class Match(Base):
    __tablename__ = "matches"
    id = Column(Integer, primary_key=True, index=True)
    team_home = Column(String, index=True)
    team_away = Column(String, index=True)
    venue = Column(String)
    date = Column(DateTime, default=datetime.utcnow)
    overs_limit = Column(Integer, default=20)
    
    events = relationship("BallEvent", back_populates="match")

class BallEvent(Base):
    __tablename__ = "ball_events"
    id = Column(Integer, primary_key=True, index=True)
    match_id = Column(Integer, ForeignKey("matches.id"))
    
    innings = Column(Integer) # 1 or 2
    over = Column(Integer)
    ball = Column(Integer)
    
    striker = Column(String)
    non_striker = Column(String)
    bowler = Column(String)
    
    runs = Column(Integer, default=0)
    extras = Column(Integer, default=0)
    extras_type = Column(String, nullable=True) # WD, NB, LB, B
    
    is_wicket = Column(Boolean, default=False)
    dismissal_type = Column(String, nullable=True)
    
    # Analytics
    footwork = Column(String, nullable=True) # Front Player, Back Foot
    shot_type = Column(String, nullable=True) # Drive, Cut, Pull
    shot_intent = Column(String, nullable=True) # Attack, Rotate
    
    bowling_line = Column(String, nullable=True) # Outside Off, Middle
    bowling_length = Column(String, nullable=True) # Full, Short
    pace_type = Column(String, nullable=True) # Fast, Spin
    
    pitch_x = Column(Float, nullable=True) # Coordinates for pitch map
    pitch_y = Column(Float, nullable=True)
    
    wagon_angle = Column(Float, nullable=True) # For wagon wheel
    wagon_distance = Column(Float, nullable=True) # For wagon wheel (0-100m)
    
    timestamp = Column(DateTime, default=datetime.utcnow)
    
    match = relationship("Match", back_populates="events")

class VideoSession(Base):
    __tablename__ = "video_sessions"
    id = Column(Integer, primary_key=True, index=True)
    match_id = Column(Integer, ForeignKey("matches.id"))
    
    start_time = Column(DateTime, default=datetime.utcnow)
    end_time = Column(DateTime, nullable=True)
    duration_seconds = Column(Integer, nullable=True)
    is_active = Column(Boolean, default=True)
    video_file_path = Column(String, nullable=True)
    
    match = relationship("Match")
