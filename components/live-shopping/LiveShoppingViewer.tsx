'use client';

import { useEffect, useState } from 'react';
import { AgoraRTCProvider, useRTCClient, useJoin, useRemoteUsers, useRemoteAudioTrack, useRemoteVideoTrack } from 'agora-rtc-react';

interface RemoteUserVideo {
  uid: string | number;
}

interface LiveShoppingViewerProps {
  channelName: string;
  userId: string;
  rtcToken: string;
  appId: string;
  onViewerCountChange?: (count: number) => void;
  onError?: (error: string) => void;
}

export function LiveShoppingViewer({
  channelName,
  userId,
  rtcToken,
  appId,
  onViewerCountChange,
  onError,
}: LiveShoppingViewerProps) {
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const client = useRTCClient();
  const remoteUsers = useRemoteUsers();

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
    if (remoteUsers.length > 0) {
      setIsConnected(true);
      if (onViewerCountChange) {
        onViewerCountChange(remoteUsers.length);
      }
    }
  }, [remoteUsers, onViewerCountChange]);

  return (
    <div className="flex flex-col h-full bg-background rounded-lg overflow-hidden">
      {/* Video Feed */}
      <div className="flex-1 bg-black relative">
        {remoteUsers.length > 0 ? (
          <div className="w-full h-full flex items-center justify-center">
            <RemoteUserVideo uid={remoteUsers[0].uid} />
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <p className="mb-2">Waiting for stream to start...</p>
              {error && <p className="text-sm text-red-500">{error}</p>}
            </div>
          </div>
        )}

        {/* Viewer Count Badge */}
        <div className="absolute bottom-4 right-4 bg-black/60 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
            <path
              fillRule="evenodd"
              d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z"
              clipRule="evenodd"
            />
          </svg>
          {remoteUsers.length} watching
        </div>
      </div>
    </div>
  );
}

function RemoteUserVideo({ uid }: RemoteUserVideo) {
  const { videoTrack } = useRemoteVideoTrack(uid);
  const { audioTrack } = useRemoteAudioTrack(uid);

  return (
    <div className="w-full h-full bg-black rounded-lg overflow-hidden">
      {videoTrack && (
        <video
          autoPlay
          playsinline
          ref={(ref) => {
            if (ref) {
              videoTrack.play(ref);
            }
          }}
          className="w-full h-full object-cover"
        />
      )}
      {audioTrack && (
        <audio
          autoPlay
          ref={(ref) => {
            if (ref) {
              audioTrack.play();
            }
          }}
        />
      )}
    </div>
  );
}
