'use client';

import { useEffect, useRef, useState } from 'react';
import AgoraRTM from 'agora-rtm-sdk';

interface ChatMessage {
  uid: string;
  text: string;
  timestamp: number;
  userName?: string;
}

interface UseAgoraRtmClientProps {
  appId: string;
  userId: string;
  rtmToken: string;
  channelName: string;
  onMessage?: (message: ChatMessage) => void;
  onError?: (error: Error) => void;
  onMemberCountChange?: (count: number) => void;
}

export function useAgoraRtmClient({
  appId,
  userId,
  rtmToken,
  channelName,
  onMessage,
  onError,
  onMemberCountChange,
}: UseAgoraRtmClientProps) {
  const clientRef = useRef<InstanceType<typeof AgoraRTM> | null>(null);
  const channelRef = useRef<any>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const initRTM = async () => {
      try {
        // Create RTM client
        const client = new AgoraRTM(appId);
        clientRef.current = client;

        // Set up event listeners
        client.on('ConnectionStateChanged', (newState, reason) => {
          console.log('[v0] RTM Connection state changed:', newState, reason);
          if (newState === 'CONNECTED') {
            setIsInitialized(true);
          }
        });

        client.on('MessageFromPeer', (message, peerId) => {
          console.log('[v0] Message from peer:', peerId, message);
          if (onMessage) {
            onMessage({
              uid: peerId,
              text: message.text,
              timestamp: Date.now(),
            });
          }
        });

        // Login to RTM
        await client.login({
          uid: userId,
          token: rtmToken,
        });

        console.log('[v0] RTM Client logged in');

        // Join channel
        const channel = await client.createChannel(channelName);
        channelRef.current = channel;

        // Set up channel event listeners
        channel.on('ChannelMessage', (message: any, memberId: string) => {
          console.log('[v0] Channel message:', memberId, message.text);
          if (onMessage) {
            onMessage({
              uid: memberId,
              text: message.text,
              timestamp: Date.now(),
            });
          }
        });

        channel.on('MemberJoined', (memberId: string) => {
          console.log('[v0] Member joined:', memberId);
        });

        channel.on('MemberLeft', (memberId: string) => {
          console.log('[v0] Member left:', memberId);
        });

        channel.on('MemberCountUpdated', (memberCount: number) => {
          console.log('[v0] Member count:', memberCount);
          if (onMemberCountChange) {
            onMemberCountChange(memberCount);
          }
        });

        await channel.join();
        console.log('[v0] Joined RTM channel:', channelName);

        setIsInitialized(true);
      } catch (error) {
        console.error('[v0] RTM initialization error:', error);
        if (onError && error instanceof Error) {
          onError(error);
        }
      }
    };

    if (appId && userId && rtmToken) {
      initRTM();
    }

    return () => {
      // Cleanup
      const cleanup = async () => {
        try {
          if (channelRef.current) {
            await channelRef.current.leave();
          }
          if (clientRef.current) {
            await clientRef.current.logout();
          }
        } catch (error) {
          console.error('[v0] RTM cleanup error:', error);
        }
      };
      cleanup();
    };
  }, [appId, userId, rtmToken, channelName, onMessage, onError, onMemberCountChange]);

  return {
    client: clientRef.current,
    channel: channelRef.current,
    isInitialized,
  };
}
