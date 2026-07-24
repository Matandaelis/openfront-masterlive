/**
 * Agora SDK Configuration
 * Settings for video streaming and real-time communication
 */

export const AGORA_CONFIG = {
  APP_ID: process.env.NEXT_PUBLIC_AGORA_APP_ID || '',

  // RTC Settings
  RTC: {
    CODEC: 'vp8' as const,
    MODE: 'live' as const,
    ROLE: 'audience' as const,
    LOG_LEVEL: 'warning' as const,
  },

  // Token Settings
  TOKEN: {
    EXPIRE_SECONDS: 3600, // 1 hour
    PRIVILEGE_EXPIRE_SECONDS: 3600,
  },

  // Channel Settings
  CHANNEL: {
    DEFAULT_AUDIO_PROFILE: 'music_standard' as const,
    DEFAULT_VIDEO_PROFILE: '480p_8' as const,
    DEFAULT_VIDEO_ENCODER_CONFIG: {
      width: 640,
      height: 480,
      bitrate: 1000,
      frameRate: 30,
    },
  },

  // RTM Settings
  RTM: {
    ENABLE: true,
    MESSAGE_RETRY_COUNT: 3,
    LOGOUT_TIMEOUT: 5000,
  },

  // Feature Flags
  FEATURES: {
    ENABLE_VIDEO: true,
    ENABLE_AUDIO: true,
    ENABLE_SCREEN_SHARE: false,
    ENABLE_RECORDING: false,
  },

  // Error Handling
  ERROR_CODES: {
    TOKEN_EXPIRED: 109,
    CHANNEL_CLOSED: 104,
    USER_OFFLINE: 5,
  },
} as const;
