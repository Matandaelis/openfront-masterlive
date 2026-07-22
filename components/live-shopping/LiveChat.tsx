'use client';

import { useEffect, useRef, useState } from 'react';
import { useAgoraRtmClient } from '@/hooks/useAgoraRtmClient';

interface ChatMessage {
  uid: string;
  text: string;
  timestamp: number;
  userName?: string;
}

interface LiveChatProps {
  channelName: string;
  userId: string;
  userName: string;
  rtmToken: string;
  appId: string;
}

export function LiveChat({
  channelName,
  userId,
  userName,
  rtmToken,
  appId,
}: LiveChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const { client, channel, isInitialized } = useAgoraRtmClient({
    appId,
    userId,
    rtmToken,
    channelName,
    onMessage: (message) => {
      setMessages((prev) => [...prev, message]);
    },
    onError: (err) => {
      console.error('[v0] RTM Error:', err);
      setError(err.message || 'Connection error');
    },
  });

  useEffect(() => {
    if (isInitialized) {
      setIsConnected(true);
      setError(null);
    }
  }, [isInitialized]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !channel) {
      return;
    }

    try {
      const messageText = inputValue.trim();
      
      // Send message through RTM channel
      await channel.sendMessage({
        text: messageText,
      });

      // Add message to local state immediately for better UX
      setMessages((prev) => [
        ...prev,
        {
          uid: userId,
          text: messageText,
          timestamp: Date.now(),
          userName,
        },
      ]);

      setInputValue('');
    } catch (err) {
      console.error('[v0] Failed to send message:', err);
      setError('Failed to send message');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full bg-background border border-border rounded-lg">
      {/* Header */}
      <div className="border-b border-border p-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-foreground">Live Chat</h3>
          <div
            className={`w-2 h-2 rounded-full ${
              isConnected ? 'bg-green-500' : 'bg-red-500'
            }`}
          />
        </div>
        {error && (
          <p className="text-xs text-red-500 mt-1">{error}</p>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
            No messages yet. Start the conversation!
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div key={idx} className="break-words">
              <div className="flex gap-2">
                <span className="text-xs font-semibold text-primary flex-shrink-0">
                  {msg.userName || msg.uid}
                </span>
                <span className="text-xs text-muted-foreground flex-shrink-0">
                  {new Date(msg.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
              <p className="text-sm text-foreground mt-1 break-words">
                {msg.text}
              </p>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-border p-3 bg-muted/50">
        <div className="flex gap-2">
          <textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            className="flex-1 px-3 py-2 bg-background border border-border rounded text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary max-h-20"
            rows={1}
            disabled={!isConnected}
          />
          <button
            onClick={handleSendMessage}
            disabled={!isConnected || !inputValue.trim()}
            className="px-3 py-2 bg-primary text-primary-foreground rounded text-sm font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
