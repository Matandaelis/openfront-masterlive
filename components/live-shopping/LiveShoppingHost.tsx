'use client';

import { useEffect, useRef, useState } from 'react';
import AgoraRTC, { AgoraRTCProvider, useRTCClient, useLocalMicrophoneTrack, useLocalCameraTrack, usePublish, useJoin } from 'agora-rtc-react';

interface LiveShoppingHostProps {
  channelName: string;
  userId: string;
  rtcToken: string;
  appId: string;
  onError?: (error: string) => void;
}

export function LiveShoppingHost({
  channelName,
  userId,
  rtcToken,
  appId,
  onError,
}: LiveShoppingHostProps) {
  const [videoReady, setVideoReady] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const client = useRTCClient();
  const { localMicrophoneTrack } = useLocalMicrophoneTrack();
  const { localCameraTrack } = useLocalCameraTrack();

  usePublish([localMicrophoneTrack, localCameraTrack]);

  useJoin(
    {
      appid: appId,
      channel: channelName,
      token: rtcToken || undefined,
      uid: parseInt(userId, 10) || undefined,
    },
    !!rtcToken || !appId
  );

  useEffect(() => {
    if (localCameraTrack && localMicrophoneTrack) {
      setVideoReady(true);
    }
  }, [localCameraTrack, localMicrophoneTrack]);

  const handleAudioToggle = async () => {
    if (localMicrophoneTrack) {
      await localMicrophoneTrack.setEnabled(!audioEnabled);
      setAudioEnabled(!audioEnabled);
    }
  };

  const handleVideoToggle = async () => {
    if (localCameraTrack) {
      await localCameraTrack.setEnabled(!videoEnabled);
      setVideoEnabled(!videoEnabled);
    }
  };

  return (
    <div className="flex flex-col h-full bg-background rounded-lg overflow-hidden">
      {/* Video Feed */}
      <div className="flex-1 bg-black relative">
        {videoReady && localCameraTrack ? (
          <div className="w-full h-full flex items-center justify-center">
            <video
              autoPlay
              muted
              playsinline
              ref={(ref) => {
                if (ref) {
                  localCameraTrack.play(ref);
                }
              }}
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <p className="mb-2">Initializing camera...</p>
              {error && <p className="text-sm text-red-500">{error}</p>}
            </div>
          </div>
        )}

        {/* Status Badge */}
        <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-2">
          <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
          LIVE
        </div>
      </div>

      {/* Controls */}
      <div className="border-t border-border p-4 bg-muted/50">
        <div className="flex gap-3 justify-center">
          <button
            onClick={handleAudioToggle}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
              audioEnabled
                ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                : 'bg-red-500 text-white hover:bg-red-600'
            }`}
          >
            <svg
              className="w-5 h-5"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              {audioEnabled ? (
                <path d="M10 15a3 3 0 100-6 3 3 0 000 6zm0-2a1 1 0 100-2 1 1 0 000 2zm6.15-4.9a1 1 0 00-1.4 1.4l2.5 2.5a7 7 0 11-9.9-9.9l2.5 2.5a1 1 0 001.4-1.4L4.34 1.34a9 9 0 1112.73 12.73l-1.92-1.93z" />
              ) : (
                <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17H5.828l8.38-8.379-2.83-2.828z" />
              )}
            </svg>
            {audioEnabled ? 'Mute' : 'Unmute'}
          </button>

          <button
            onClick={handleVideoToggle}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
              videoEnabled
                ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                : 'bg-red-500 text-white hover:bg-red-600'
            }`}
          >
            <svg
              className="w-5 h-5"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              {videoEnabled ? (
                <path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4V5h12v10z" />
              ) : (
                <path d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
              )}
            </svg>
            {videoEnabled ? 'Stop Video' : 'Start Video'}
          </button>
        </div>
      </div>
    </div>
  );
}
