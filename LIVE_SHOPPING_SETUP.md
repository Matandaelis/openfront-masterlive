# Live Shopping Feature with Agora

## Overview
This project now includes a comprehensive live shopping feature powered by Agora SDK, enabling real-time video streaming and live chat for host-led product showcases.

## Architecture

### Components
- **LiveShoppingHost**: Broadcaster component for hosts (RTC publisher role)
- **LiveShoppingViewer**: Viewer component for audiences (RTC subscriber role)
- **LiveChat**: Real-time messaging via Agora RTM (messaging service)
- **ProductShowcase**: Product display component with carousel functionality

### Pages
- `/us/live-shopping` - Directory listing active livestream sessions
- `/us/live-shopping/host?sessionId=<id>` - Host broadcasting page
- `/us/live-shopping/<sessionId>` - Viewer/audience page

### API Routes
- `POST /api/agora/token` - Generate RTC + RTM tokens with role-based access
- `GET /api/config/agora` - Retrieve Agora App ID configuration
- `GET/POST /api/live-shopping/sessions` - Manage livestream sessions

## Setup Instructions

### 1. Get Agora Credentials
1. Sign up at https://console.agora.io
2. Create a new project
3. Copy your App ID
4. Enable App Certificate (recommended for security)

### 2. Configure Environment Variables
Add to `.env.local`:
```
AGORA_APP_ID=your_app_id_here
AGORA_APP_CERTIFICATE=your_app_certificate_here
NEXT_PUBLIC_AGORA_APP_ID=your_app_id_here
```

### 3. Install Dependencies
The following packages are already installed:
- `agora-rtc-sdk-ng` - Video/audio streaming
- `agora-rtm-sdk` - Real-time messaging
- `agora-token` - Token generation

### 4. Database Setup
The feature uses the existing `LiveStream` model in Prisma schema:
```
model LiveStream {
  id              String
  title           String
  description     String
  status          LiveStreamStatusType (scheduled, active, ended)
  channelName     String  @unique
  host            User
  products        Product[]
  pinnedProduct   Product?
  scheduledAt     DateTime?
  startedAt       DateTime?
  endedAt         DateTime?
  coverImage      String
  viewerCount     Int
  likes           Int
  metadata        Json
}
```

## Features

### For Hosts
- Broadcast video to multiple viewers simultaneously
- Mute/unmute microphone during stream
- Enable/disable camera feed
- Switch between featured products
- View and respond to live chat messages
- See real-time viewer count

### For Viewers
- Join active livestream sessions
- Watch host's video feed in real-time
- Send and receive messages in live chat
- View products being showcased
- Add products to cart directly from stream
- See viewer count and stream status

### Real-time Interactions
- **Video Streaming**: Agora RTC SDK handles low-latency video/audio
- **Chat**: Agora RTM provides millisecond messaging
- **Presence**: Member join/leave events via RTM channel
- **Token Management**: 1-hour expiration with automatic renewal capability

## Token Generation Flow

1. Client requests tokens from `/api/agora/token`
2. Backend validates role (host=publisher, viewer=subscriber)
3. Backend generates:
   - **RTC Token**: Controls video streaming permissions
   - **RTM Token**: Controls messaging permissions
4. Tokens expire after 1 hour (3600 seconds)
5. Tokens are role-specific to prevent unauthorized broadcasts

## Security Considerations

- App Certificate is never exposed to client (server-side token generation only)
- Subscribers cannot broadcast (RTC role enforcement)
- Channel-based isolation (each session has unique channel)
- Token expiration limits unauthorized access window

## Testing the Feature

### Local Development
1. Ensure `.env.local` is configured with Agora credentials
2. Start dev server: `npm run dev`
3. Visit `http://localhost:3000/us/live-shopping`
4. Click "Go Live" to start a broadcast
5. Open the provided link in another browser/tab as viewer

### Production Deployment
- Ensure `AGORA_APP_ID` and `AGORA_APP_CERTIFICATE` are set in production env
- Token generation will use these credentials
- Monitor token expiration and implement refresh logic if sessions exceed 1 hour
- Consider implementing session persistence for long-running streams

## Known Limitations & Future Enhancements

### Current Limitations
- Product showcase uses mock data (not integrated with product database yet)
- Session persistence requires manual database updates
- Viewer count relies on RTM member list (not real database count)
- No recording functionality implemented yet
- No multi-host support

### Future Enhancements
1. **Recording**: Integrate Agora Cloud Recording for VOD
2. **Analytics**: Track viewership metrics, conversion rates
3. **Moderation**: Chat filters, spam prevention
4. **Multi-host**: Support concurrent broadcasts from multiple sellers
5. **Product Integration**: Direct product database queries for real inventory
6. **Notifications**: Push notifications for session starts/schedule changes
7. **Comments/Reactions**: Rich interaction beyond text chat

## Troubleshooting

### "Token generation failed"
- Verify `AGORA_APP_ID` and `AGORA_APP_CERTIFICATE` are set
- Check token generation route is accessible at `/api/agora/token`
- Ensure App ID matches Agora Console project

### "Connection refused"
- Dev server may still be starting - wait 30 seconds
- Check dev server logs for compilation errors
- Verify Agora SDK packages are installed: `npm install agora-rtc-sdk-ng agora-rtm-sdk agora-token`

### "Blank video feed"
- Check browser camera permissions
- Verify camera is not in use by another app
- Try refreshing the page
- Check browser console for detailed errors

## File Structure
```
/components/live-shopping/
  - LiveChat.tsx          # RTM messaging component
  - LiveShoppingHost.tsx  # RTC broadcaster component
  - LiveShoppingViewer.tsx # RTC viewer component
  - ProductShowcase.tsx   # Product carousel display

/hooks/
  - useAgoraRtmClient.ts  # RTM client initialization hook

/app/api/
  - /agora/token/route.ts           # Token generation endpoint
  - /config/agora/route.ts          # Config endpoint
  - /live-shopping/sessions/route.ts # Session management

/app/(storefront)/[countryCode]/live-shopping/
  - page.tsx              # Directory listing page
  - host/page.tsx         # Host broadcast page
  - [sessionId]/page.tsx  # Viewer page
```

## References
- [Agora RTC SDK Docs](https://docs.agora.io/en/video-calling/overview)
- [Agora RTM Docs](https://docs.agora.io/en/real-time-messaging/overview)
- [Token Generation](https://docs.agora.io/en/video-calling/get-started/authentication-workflow)
