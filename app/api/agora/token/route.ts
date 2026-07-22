import { NextRequest, NextResponse } from "next/server";

/**
 * Agora RTC Token Server
 *
 * Follows Agora skill reference guidelines:
 * - Uses `agora-token` (npm) package with AccessToken2 format
 * - Uses RtcRole.SUBSCRIBER for audience-only (prevents stream bombing)
 * - UID in token must match UID used to join
 * - Max token validity: 24 hours
 * - Never exposes App Certificate on client
 *
 * @see .agents/skills/agora/references/server/tokens.md
 * @see .agents/skills/agora/references/rtc/README.md (Critical Rules #5, #6)
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const channelName = searchParams.get("channelName");
    const roleParam = searchParams.get("role") || "subscriber";
    const uidParam = searchParams.get("uid") || "0";

    if (!channelName) {
      return NextResponse.json(
        { error: "channelName is required" },
        { status: 400 }
      );
    }

    const appId = process.env.AGORA_APP_ID || process.env.NEXT_PUBLIC_AGORA_APP_ID || "";
    const appCertificate = process.env.AGORA_APP_CERTIFICATE || "";

    const uid = parseInt(uidParam, 10) || 0;
    // Max token validity: 24 hours (per Agora docs)
    const tokenExpireSeconds = 3600 * 24;
    // Privilege expiration: 0 = same as tokenExpire
    const privilegeExpireSeconds = 0;

    let token = "";

    if (appId && appCertificate) {
      try {
        // Use `agora-token` npm package (AccessToken2 format)
        // Ref: .agents/skills/agora/references/server/tokens.md
        const { RtcTokenBuilder, RtcRole } = await import("agora-token");

        // Use RtcRole.SUBSCRIBER for audience-only to prevent stream bombing
        // Ref: .agents/skills/agora/references/rtc/README.md Critical Rule #6
        const role =
          roleParam === "publisher" || roleParam === "host"
            ? RtcRole.PUBLISHER
            : RtcRole.SUBSCRIBER;

        token = RtcTokenBuilder.buildTokenWithUid(
          appId,
          appCertificate,
          channelName,
          uid,
          role,
          tokenExpireSeconds,
          privilegeExpireSeconds
        );
      } catch (err) {
        // Fallback to legacy agora-access-token if agora-token is not installed
        try {
          const legacy = await import("agora-access-token");
          const currentTimestamp = Math.floor(Date.now() / 1000);
          const privilegeExpiredTs = currentTimestamp + tokenExpireSeconds;
          const role =
            roleParam === "publisher" || roleParam === "host"
              ? legacy.RtcRole.PUBLISHER
              : legacy.RtcRole.SUBSCRIBER;

          token = legacy.RtcTokenBuilder.buildTokenWithUid(
            appId,
            appCertificate,
            channelName,
            uid,
            role,
            privilegeExpiredTs
          );
        } catch (legacyErr) {
          console.warn(
            "Agora token generation failed. Ensure `agora-token` or `agora-access-token` is installed:",
            legacyErr
          );
        }
      }
    } else {
      // Warn in development if credentials are missing
      console.warn(
        "⚠️  Agora App Certificate not set. Token auth is disabled — " +
        "any channel can be joined without authentication. " +
        "Set AGORA_APP_ID and AGORA_APP_CERTIFICATE environment variables. " +
        "See: https://console.agora.io → Project Management → Edit → App Certificate"
      );
    }

    // Generate RTM token for messaging/chat
    let rtmToken = "";
    if (appId && appCertificate) {
      try {
        const { RtmTokenBuilder } = await import("agora-token");
        const userAccount = uidParam || "0";
        rtmToken = RtmTokenBuilder.buildToken(
          appId,
          appCertificate,
          userAccount,
          RtmTokenBuilder.RtmUserTypes.NORMAL,
          tokenExpireSeconds,
          privilegeExpireSeconds
        );
      } catch (err) {
        console.warn("RTM token generation failed:", err);
      }
    }

    return NextResponse.json({
      appId,
      channelName,
      token: token || null,
      rtmToken: rtmToken || null,
      uid,
      role: roleParam,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to generate token" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  return GET(req);
}
