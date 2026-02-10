import React, { useEffect, useRef, useState } from 'react';

const VideoStream = () => {
    const videoRef = useRef(null);
    const [pc, setPc] = useState(null);
    const [devices, setDevices] = useState([]);
    const [selectedDevice, setSelectedDevice] = useState("0");
    const [isRecording, setIsRecording] = useState(false);
    const [sourceType, setSourceType] = useState('usb'); // 'usb' or 'local'
    const [localPath, setLocalPath] = useState('');

    useEffect(() => {
        fetch('http://localhost:8000/video/devices')
            .then(res => res.json())
            .then(data => setDevices(data));
    }, []);

    const startStream = async () => {
        // Stop previous connection if exists
        if (pc) {
            pc.close();
        }

        const newPc = new RTCPeerConnection();

        newPc.ontrack = (event) => {
            if (videoRef.current) {
                videoRef.current.srcObject = event.streams[0];
            }
        };

        newPc.addTransceiver('video', { direction: 'recvonly' });

        const offer = await newPc.createOffer();
        await newPc.setLocalDescription(offer);

        const source = sourceType === 'usb' ? selectedDevice : localPath;

        const response = await fetch('http://localhost:8000/webrtc/offer', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                sdp: newPc.localDescription.sdp,
                type: newPc.localDescription.type,
                source: source.toString()
            }),
        });

        const answer = await response.json();
        await newPc.setRemoteDescription(new RTCSessionDescription(answer));
        setPc(newPc);
    };

    const toggleRecording = async () => {
        const endpoint = isRecording ? '/video/record/stop' : '/video/record/start/1';
        const response = await fetch(`http://localhost:8000${endpoint}`, { method: 'POST' });
        if (response.ok) {
            setIsRecording(!isRecording);
        }
    };

    return (
        <div className="video-container glassmorphism p-4 rounded-xl border border-white-5">
            <div className="flex flex-col gap-4 mb-4">
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${pc ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.6)]' : 'bg-gray-600'}`}></div>
                        <h2 className="text-xl font-bold text-white">Match Live Feed</h2>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={toggleRecording}
                            className={`${isRecording ? 'bg-red-600 animate-pulse' : 'bg-gray-700 hover:bg-gray-600'} text-white px-4 py-1.5 rounded-lg transition-all font-bold text-sm shadow-lg flex items-center gap-2`}
                        >
                            <div className={`w-2 h-2 rounded-full ${isRecording ? 'bg-white' : 'bg-red-500'}`}></div>
                            {isRecording ? 'Stop Recording' : 'Record Feed'}
                        </button>
                        <button
                            onClick={startStream}
                            className={`${pc ? 'bg-gray-700 hover:bg-gray-600' : 'bg-blue-600 hover:bg-blue-500'} text-white px-5 py-1.5 rounded-lg transition-all font-bold text-sm shadow-lg`}
                        >
                            {pc ? 'Reconnect' : 'Connect Source'}
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-3 bg-black-40 p-3 rounded-xl border border-white-10">
                    <div className="flex flex-col gap-1">
                        <label className="text-xs uppercase tracking-wider text-gray-500 font-bold ml-1">Input Type</label>
                        <div className="flex bg-gray-900 p-1 rounded-lg border border-white-5">
                            <button
                                className={`px-4 py-1-5 rounded-md flex-1 text-xs font-bold transition-all ${sourceType === 'usb' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500'}`}
                                onClick={() => setSourceType('usb')}
                            >
                                HARDWARE
                            </button>
                            <button
                                className={`px-4 py-1-5 rounded-md flex-1 text-xs font-bold transition-all ${sourceType === 'local' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500'}`}
                                onClick={() => setSourceType('local')}
                            >
                                VIRTUAL/FILE
                            </button>
                        </div>
                    </div>

                    <div className="flex flex-col gap-1">
                        <label className="text-xs uppercase tracking-wider text-gray-500 font-bold ml-1">Device / Path</label>
                        {sourceType === 'usb' ? (
                            <div className="relative group">
                                <select
                                    className="w-full bg-gray-900 text-white rounded-lg px-3 py-1-5 text-sm border border-white-10 outline-none focus:border-blue-500 transition-colors appearance-none"
                                    value={selectedDevice}
                                    onChange={(e) => setSelectedDevice(e.target.value)}
                                >
                                    {devices.map(d => (
                                        <option key={d.id} value={d.id}>{d.name}</option>
                                    ))}
                                    {devices.length === 0 && <option value="0">Scanning...</option>}
                                </select>
                                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                                    ▼
                                </div>
                            </div>
                        ) : (
                            <input
                                type="text"
                                placeholder="E.g. C:\Cricket\Source.mp4"
                                className="w-full bg-gray-900 text-white rounded-lg px-3 py-1-5 text-sm border border-white-10 outline-none focus:border-blue-500 transition-colors"
                                value={localPath}
                                onChange={(e) => setLocalPath(e.target.value)}
                            />
                        )}
                    </div>
                </div>
            </div>

            <div className="relative aspect-video bg-[#0a0a0a] rounded-xl overflow-hidden shadow-2xl border border-white-10 group">
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full h-full object-contain"
                />

                {/* Overlay status */}
                {!pc && (
                    <div className="absolute inset-x-0 bottom-0 top-0 flex items-center justify-center bg-black-600 backdrop-blur-sm">
                        <div className="text-center p-6 rounded-2xl bg-gray-900 border border-white-10 shadow-2xl">
                            <div className="mb-4 text-blue-500 animate-pulse">
                                <svg className="w-12 h-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                            </div>
                            <p className="text-white font-bold mb-1">Source Offline</p>
                            <p className="text-gray-400 text-xs">Select capture device and click 'Connect'</p>
                        </div>
                    </div>
                )}

                {pc && (
                    <div className="absolute top-4 right-4 flex gap-2">
                        <span className="bg-green-500/20 text-green-400 text-[10px] font-bold px-2 py-1 rounded border border-green-500/30 backdrop-blur-md">
                            LIVE
                        </span>
                        {selectedDevice.toLowerCase().includes('yuan') && (
                            <span className="bg-blue-500/20 text-blue-400 text-[10px] font-bold px-2 py-1 rounded border border-blue-500/30 backdrop-blur-md">
                                YUAN
                            </span>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default VideoStream;
