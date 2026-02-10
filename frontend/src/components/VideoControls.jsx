import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:8000';

const VideoControls = ({ matchId }) => {
    const [activeSession, setActiveSession] = useState(null);
    const [loading, setLoading] = useState(false);
    const [isRecording, setIsRecording] = useState(false);

    // Media Recording Refs
    const mediaRecorderRef = useRef(null);
    const chunksRef = useRef([]);
    const sessionRef = useRef(null);

    useEffect(() => {
        fetchActiveSession();
    }, [matchId]);

    const fetchActiveSession = async () => {
        try {
            const res = await axios.get(`${API_URL}/video/active/${matchId}`);
            setActiveSession(res.data);
            sessionRef.current = res.data;
        } catch (error) {
            console.error('Error fetching active session:', error);
        }
    };

    const startRecording = async () => {
        try {
            // Request screen capture
            const stream = await navigator.mediaDevices.getDisplayMedia({
                video: { cursor: "always" },
                audio: false
            });

            const recorder = new MediaRecorder(stream, {
                mimeType: 'video/webm; codecs=vp9'
            });

            recorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    chunksRef.current.push(e.data);
                }
            };

            recorder.onstop = async () => {
                const blob = new Blob(chunksRef.current, { type: 'video/webm' });
                chunksRef.current = []; // reset for next time

                // Stop all tracks
                stream.getTracks().forEach(track => track.stop());

                // Upload the recorded video
                if (sessionRef.current) {
                    const formData = new FormData();
                    formData.append('file', blob, 'recording.webm');

                    try {
                        await axios.post(`${API_URL}/video/upload/${sessionRef.current.id}`, formData, {
                            headers: { 'Content-Type': 'multipart/form-data' }
                        });
                        console.log('Video uploaded successfully');
                    } catch (err) {
                        console.error('Failed to upload video:', err);
                        alert('Video upload failed, but session ended.');
                    }
                }
            };

            mediaRecorderRef.current = recorder;
            recorder.start();
            setIsRecording(true);
            return true;
        } catch (err) {
            console.error("Error starting recording:", err);
            alert("Could not start recording: " + err.message);
            return false;
        }
    };

    const handleStart = async () => {
        setLoading(true);
        try {
            // 1. Create session in DB
            const res = await axios.post(`${API_URL}/video/start/`, { match_id: matchId });
            const session = res.data;
            setActiveSession(session);
            sessionRef.current = session;

            // 2. Start browser recording
            const success = await startRecording();
            if (!success) {
                // If recording failed, we might want to "end" the session immediately
                await axios.post(`${API_URL}/video/end/${session.id}`);
                setActiveSession(null);
            }
        } catch (error) {
            alert(error.response?.data?.detail || 'Error starting session');
        } finally {
            setLoading(false);
        }
    };

    const handleEnd = async () => {
        if (!activeSession) return;
        setLoading(true);
        try {
            // 1. Stop recording (this triggers the upload logic in onstop)
            if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
                mediaRecorderRef.current.stop();
                setIsRecording(false);
            }

            // 2. Mark session as ended in DB
            await axios.post(`${API_URL}/video/end/${activeSession.id}`);
            setActiveSession(null);
            sessionRef.current = null;
            alert('Session ended and recording is being processed/uploaded.');
        } catch (error) {
            alert(error.response?.data?.detail || 'Error ending session');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="video-controls" style={{
            display: 'flex',
            gap: '1rem',
            margin: '1rem 0',
            padding: '1rem',
            background: 'var(--bg-panel)',
            borderRadius: '8px',
            border: '1px solid var(--border)',
            position: 'relative'
        }}>
            {/* Single Toggle Button */}
            <button
                className={`btn-score ${activeSession ? 'recording' : ''}`}
                onClick={activeSession ? handleEnd : handleStart}
                disabled={loading}
                style={{
                    flex: 1,
                    background: activeSession ? '#ef4444' : 'var(--color-brand)',
                    color: activeSession ? 'white' : 'black',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    height: '40px',
                    fontWeight: 'bold',
                    borderRadius: '6px',
                    border: 'none',
                    transition: 'all 0.3s ease',
                    boxShadow: activeSession ? '0 0 15px rgba(239, 68, 68, 0.3)' : 'none'
                }}
            >
                {loading ? (
                    'Processing...'
                ) : activeSession ? (
                    'End Video Recording'
                ) : (
                    'Start Video Recording'
                )}
            </button>

            {activeSession && (
                <div style={{
                    position: 'absolute',
                    top: '-15px',
                    right: '10px',
                    color: '#ef4444',
                    fontSize: '0.7rem',
                    fontWeight: 'bold',
                    background: 'var(--bg-panel)',
                    padding: '2px 8px',
                    borderRadius: '10px',
                    border: '1px solid #ef4444',
                    animation: 'pulse 2s infinite',
                    boxShadow: '0 0 5px rgba(239, 68, 68, 0.5)'
                }}>
                    ● {isRecording ? 'LIVE' : 'ACTIVE'} SESSION
                </div>
            )}
        </div>
    );
};

export default VideoControls;
