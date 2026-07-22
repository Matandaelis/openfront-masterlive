"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  Radio,
  Pin,
  PinOff,
  Send,
  Users,
  Heart,
  Eye,
  ArrowLeft,
  ShoppingBag,
  Sparkles,
  MessageSquare,
  Package,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";

interface StreamData {
  id: string;
  title: string;
  description?: string;
  status: "scheduled" | "live" | "ended";
  channelName: string;
  viewerCount: number;
  likes: number;
  pinnedProduct?: {
    id: string;
    title: string;
    thumbnail?: string;
    productVariants?: any[];
  } | null;
  products?: Array<{
    id: string;
    title: string;
    thumbnail?: string;
    productVariants?: any[];
  }>;
}

interface ChatMessage {
  id: string;
  userName: string;
  message: string;
  timestamp: number;
  type?: "chat" | "reaction" | "system";
  reactionType?: string;
}

export function LiveShoppingStudioPage() {
  const params = useParams();
  const router = useRouter();
  const streamId = params?.id as string;

  const [stream, setStream] = useState<StreamData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPublishing, setIsPublishing] = useState(false);
  const [micEnabled, setMicEnabled] = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [pinnedProductId, setPinnedProductId] = useState<string | null>(null);
  const [agoraAppId, setAgoraAppId] = useState("");

  const localVideoRef = useRef<HTMLDivElement>(null);
  const agoraClientRef = useRef<any>(null);
  const localAudioTrackRef = useRef<any>(null);
  const localVideoTrackRef = useRef<any>(null);

  // Fetch Stream Info
  const fetchStreamInfo = async () => {
    try {
      const res = await fetch(`/api/live-stream/${streamId}`);
      if (res.ok) {
        const data = await res.json();
        setStream(data.stream);
        setPinnedProductId(data.stream?.pinnedProduct?.id || null);
      }
    } catch (err) {
      console.error("Error fetching stream info:", err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Chat Messages
  const fetchChat = async () => {
    try {
      const res = await fetch(`/api/live-stream/${streamId}/chat`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
        if (data.stream) {
          setStream((prev) =>
            prev
              ? {
                  ...prev,
                  viewerCount: data.stream.viewerCount,
                  likes: data.stream.likes,
                  pinnedProduct: data.stream.pinnedProduct,
                }
              : prev
          );
        }
      }
    } catch (err) {
      console.error("Error fetching chat:", err);
    }
  };

  useEffect(() => {
    if (streamId) {
      fetchStreamInfo();
    }
  }, [streamId]);

  useEffect(() => {
    if (!streamId) return;
    const interval = setInterval(fetchChat, 2500);
    return () => clearInterval(interval);
  }, [streamId]);

  // Initialize Local Media Preview & Agora WebRTC Client
  useEffect(() => {
    let agoraModule: any = null;

    const initAgoraPreview = async () => {
      try {
        agoraModule = await import("agora-rtc-sdk-ng");
        const AgoraRTC = agoraModule.default || agoraModule;
        AgoraRTC.setLogLevel(3); // Error level logs

        // Create tracks for local preview
        const audioTrack = await AgoraRTC.createMicrophoneAudioTrack().catch(
          (e: any) => console.warn("Mic permission denied or not found:", e)
        );
        const videoTrack = await AgoraRTC.createCameraVideoTrack().catch(
          (e: any) => console.warn("Camera permission denied or not found:", e)
        );

        localAudioTrackRef.current = audioTrack;
        localVideoTrackRef.current = videoTrack;

        if (videoTrack && localVideoRef.current) {
          videoTrack.play(localVideoRef.current);
        }
      } catch (err) {
        console.warn("Camera/Mic preview failed:", err);
      }
    };

    initAgoraPreview();

    // Agora Critical Rule #3: Always stop() then close() local tracks
    return () => {
      if (localAudioTrackRef.current) {
        localAudioTrackRef.current.stop();
        localAudioTrackRef.current.close();
        localAudioTrackRef.current = null;
      }
      if (localVideoTrackRef.current) {
        localVideoTrackRef.current.stop();
        localVideoTrackRef.current.close();
        localVideoTrackRef.current = null;
      }
      if (agoraClientRef.current) {
        agoraClientRef.current.leave();
        agoraClientRef.current = null;
      }
    };
  }, []);

  // Start Live Broadcast
  const handleStartBroadcast = async () => {
    if (!stream) return;

    try {
      // 1. Fetch Agora Token
      const tokenRes = await fetch(
        `/api/agora/token?channelName=${encodeURIComponent(
          stream.channelName
        )}&role=publisher`
      );
      const tokenData = await tokenRes.json();

      const appId = tokenData.appId || process.env.NEXT_PUBLIC_AGORA_APP_ID || "";
      setAgoraAppId(appId);

      // 2. Join Channel via Agora RTC Client if App ID exists
      if (appId) {
        const AgoraRTC = (await import("agora-rtc-sdk-ng")).default;
        const client = AgoraRTC.createClient({ mode: "live", codec: "vp8" });
        agoraClientRef.current = client;

        // Agora Critical Rule #1: Register event handlers BEFORE joining
        client.on("user-published", async (user: any, mediaType: string) => {
          await client.subscribe(user, mediaType);
        });

        // Agora Critical Rule #5: Handle token renewal
        client.on("token-privilege-will-expire", async () => {
          console.log("Token privilege will expire, renewing...");
          try {
            const renewRes = await fetch(
              `/api/agora/token?channelName=${encodeURIComponent(stream.channelName)}&role=publisher`
            );
            const renewData = await renewRes.json();
            if (renewData.token) {
              await client.renewToken(renewData.token);
            }
          } catch (renewErr) {
            console.error("Token renewal failed:", renewErr);
          }
        });

        await client.setClientRole("host");
        await client.join(appId, stream.channelName, tokenData.token || null, null);

        const tracksToPublish = [];
        if (localAudioTrackRef.current) tracksToPublish.push(localAudioTrackRef.current);
        if (localVideoTrackRef.current) tracksToPublish.push(localVideoTrackRef.current);

        if (tracksToPublish.length > 0) {
          await client.publish(tracksToPublish);
        }
      }

      // 3. Update Stream Status in Backend to Live
      await fetch(`/api/live-stream/${streamId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "live" }),
      });

      setIsPublishing(true);
      setStream((prev) => (prev ? { ...prev, status: "live" } : null));

      // Post system announcement
      await fetch(`/api/live-stream/${streamId}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userName: "Host",
          message: "Broadcast started! Welcome everyone to the live stream.",
          type: "system",
        }),
      });
    } catch (err) {
      console.error("Failed to start broadcast:", err);
    }
  };

  // End Live Broadcast
  const handleEndBroadcast = async () => {
    try {
      if (agoraClientRef.current) {
        await agoraClientRef.current.leave();
      }

      await fetch(`/api/live-stream/${streamId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "ended" }),
      });

      setIsPublishing(false);
      setStream((prev) => (prev ? { ...prev, status: "ended" } : null));

      await fetch(`/api/live-stream/${streamId}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userName: "Host",
          message: "Broadcast has ended. Thank you for shopping with us!",
          type: "system",
        }),
      });
    } catch (err) {
      console.error("Failed to end broadcast:", err);
    }
  };

  // Toggle Mic
  const toggleMic = () => {
    if (localAudioTrackRef.current) {
      localAudioTrackRef.current.setEnabled(!micEnabled);
      setMicEnabled(!micEnabled);
    }
  };

  // Toggle Video
  const toggleVideo = () => {
    if (localVideoTrackRef.current) {
      localVideoTrackRef.current.setEnabled(!videoEnabled);
      setVideoEnabled(!videoEnabled);
    }
  };

  // Pin / Unpin Product
  const handlePinProduct = async (productId: string) => {
    const newPinnedId = pinnedProductId === productId ? null : productId;
    setPinnedProductId(newPinnedId);

    try {
      const res = await fetch(`/api/live-stream/${streamId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pinnedProductId: newPinnedId }),
      });

      if (res.ok) {
        const data = await res.json();
        setStream((prev) =>
          prev ? { ...prev, pinnedProduct: data.stream.pinnedProduct } : null
        );

        // System message for pinned product update
        const productObj = stream?.products?.find((p) => p.id === productId);
        if (newPinnedId && productObj) {
          await fetch(`/api/live-stream/${streamId}/chat`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              userName: "Host",
              message: `Pinned featured product: "${productObj.title}"`,
              type: "system",
            }),
          });
        }
      }
    } catch (err) {
      console.error("Error toggling product pin:", err);
    }
  };

  // Send Chat Message as Host
  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    try {
      await fetch(`/api/live-stream/${streamId}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userName: "Merchant (Host)",
          message: chatInput,
          type: "chat",
        }),
      });
      setChatInput("");
      fetchChat();
    } catch (err) {
      console.error("Error sending chat:", err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="text-center space-y-3">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-600 mx-auto"></div>
          <p className="text-muted-foreground text-sm">Initializing Studio Environment...</p>
        </div>
      </div>
    );
  }

  if (!stream) {
    return (
      <div className="p-6 text-center">
        <h2 className="text-xl font-bold">Stream Not Found</h2>
        <Button onClick={() => router.push("/dashboard/platform/live-shopping")} className="mt-4">
          Return to Live Shopping
        </Button>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/platform/live-shopping">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold">{stream.title}</h1>
              {stream.status === "live" ? (
                <Badge className="bg-red-600 text-white animate-pulse">LIVE NOW</Badge>
              ) : stream.status === "ended" ? (
                <Badge variant="outline">Ended</Badge>
              ) : (
                <Badge variant="secondary">Scheduled</Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground font-mono mt-0.5">
              Channel: {stream.channelName}
            </p>
          </div>
        </div>

        {/* Live Counters & Main Controls */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-slate-100 px-3 py-1.5 rounded-lg text-sm">
            <span className="flex items-center gap-1 text-slate-700 font-medium">
              <Eye className="h-4 w-4 text-red-500" /> {stream.viewerCount || 0}
            </span>
            <span className="text-slate-300">|</span>
            <span className="flex items-center gap-1 text-slate-700 font-medium">
              <Heart className="h-4 w-4 text-pink-500 fill-pink-500" /> {stream.likes || 0}
            </span>
          </div>

          {stream.status !== "live" ? (
            <Button
              onClick={handleStartBroadcast}
              className="bg-red-600 hover:bg-red-700 text-white shadow font-semibold"
            >
              <Radio className="h-4 w-4 mr-2 animate-pulse" /> Go Live Broadcast
            </Button>
          ) : (
            <Button onClick={handleEndBroadcast} variant="destructive" className="font-semibold">
              End Stream
            </Button>
          )}
        </div>
      </div>

      {/* Main Grid: Studio Video Feed + Product Catalog + Live Chat */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Video Broadcast Feed & Media Controls (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          <Card className="overflow-hidden border-slate-800 bg-slate-950 text-white shadow-xl">
            <CardHeader className="p-3 bg-slate-900 border-b border-slate-800 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <Video className="h-4 w-4 text-red-500" />
                <span className="text-sm font-semibold">Camera Broadcast Studio</span>
              </div>
              <Badge variant="outline" className="border-slate-700 text-slate-300 text-xs">
                Agora WebRTC 720p HD
              </Badge>
            </CardHeader>

            <CardContent className="p-0">
              {/* Local Video Canvas */}
              <div className="relative aspect-video bg-black w-full overflow-hidden flex items-center justify-center">
                <div ref={localVideoRef} className="w-full h-full object-cover"></div>

                {!videoEnabled && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900 text-slate-400">
                    <VideoOff className="h-12 w-12 mb-2" />
                    <p className="text-sm">Camera Muted</p>
                  </div>
                )}

                {/* Stream Overlay info */}
                <div className="absolute top-4 left-4 flex items-center gap-2 z-10">
                  {stream.status === "live" && (
                    <Badge className="bg-red-600 text-white animate-pulse px-2.5 py-1 text-xs">
                      REC • LIVE BROADCAST
                    </Badge>
                  )}
                </div>

                {/* Pinned Product Preview Overlay */}
                {stream.pinnedProduct && (
                  <div className="absolute bottom-4 left-4 right-4 bg-black/80 backdrop-blur-md border border-white/20 p-3 rounded-lg flex items-center justify-between text-white animate-in fade-in slide-in-from-bottom-2 z-10">
                    <div className="flex items-center gap-3">
                      <Badge className="bg-red-600 text-white text-[10px] uppercase tracking-wider">
                        PINNED PRODUCT
                      </Badge>
                      <span className="text-sm font-semibold line-clamp-1">
                        {stream.pinnedProduct.title}
                      </span>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handlePinProduct(stream.pinnedProduct!.id)}
                      className="text-slate-300 hover:text-white h-7 text-xs"
                    >
                      <PinOff className="h-3.5 w-3.5 mr-1" /> Unpin
                    </Button>
                  </div>
                )}
              </div>

              {/* Hardware Toolbar */}
              <div className="p-4 bg-slate-900 border-t border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant={micEnabled ? "secondary" : "destructive"}
                    onClick={toggleMic}
                  >
                    {micEnabled ? <Mic className="h-4 w-4 mr-2" /> : <MicOff className="h-4 w-4 mr-2" />}
                    {micEnabled ? "Mic On" : "Muted"}
                  </Button>

                  <Button
                    size="sm"
                    variant={videoEnabled ? "secondary" : "destructive"}
                    onClick={toggleVideo}
                  >
                    {videoEnabled ? (
                      <Video className="h-4 w-4 mr-2" />
                    ) : (
                      <VideoOff className="h-4 w-4 mr-2" />
                    )}
                    {videoEnabled ? "Camera On" : "Camera Off"}
                  </Button>
                </div>

                <Link href={`/live/${stream.id}`} target="_blank">
                  <Button size="sm" variant="outline" className="text-slate-200 border-slate-700">
                    <Eye className="h-4 w-4 mr-2 text-red-400" /> Customer Storefront View
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Middle Column: Product Catalog & Pinning (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="h-full flex flex-col">
            <CardHeader className="p-4 pb-3 border-b">
              <CardTitle className="text-base flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <ShoppingBag className="h-4 w-4 text-red-600" /> Showcase Products
                </span>
                <Badge variant="outline">{stream.products?.length || 0} Items</Badge>
              </CardTitle>
            </CardHeader>

            <CardContent className="p-0 flex-1">
              <ScrollArea className="h-[450px] p-4">
                {!stream.products || stream.products.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground text-sm">
                    No products added to this stream.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {stream.products.map((product) => {
                      const isPinned = pinnedProductId === product.id;
                      return (
                        <div
                          key={product.id}
                          className={`p-3 rounded-lg border flex items-center justify-between gap-3 transition-all ${
                            isPinned
                              ? "border-red-500 bg-red-50/60 shadow-sm"
                              : "border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            {product.thumbnail ? (
                              <img
                                src={product.thumbnail}
                                alt={product.title}
                                className="h-12 w-12 rounded object-cover border bg-white"
                              />
                            ) : (
                              <div className="h-12 w-12 rounded bg-slate-100 flex items-center justify-center">
                                <Package className="h-5 w-5 text-slate-400" />
                              </div>
                            )}
                            <div>
                              <h4 className="text-sm font-medium line-clamp-1">{product.title}</h4>
                              <p className="text-xs text-muted-foreground mt-0.5">
                                {isPinned ? (
                                  <span className="text-red-600 font-semibold flex items-center gap-1">
                                    <Sparkles className="h-3 w-3" /> Pinned Live
                                  </span>
                                ) : (
                                  "Available to Pin"
                                )}
                              </p>
                            </div>
                          </div>

                          <Button
                            size="sm"
                            variant={isPinned ? "destructive" : "default"}
                            onClick={() => handlePinProduct(product.id)}
                            className={
                              !isPinned
                                ? "bg-red-600 hover:bg-red-700 text-white font-medium text-xs"
                                : "text-xs"
                            }
                          >
                            {isPinned ? (
                              <>
                                <PinOff className="h-3.5 w-3.5 mr-1" /> Unpin
                              </>
                            ) : (
                              <>
                                <Pin className="h-3.5 w-3.5 mr-1" /> Pin to Stream
                              </>
                            )}
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Live Chat Console Bottom Panel */}
      <Card>
        <CardHeader className="p-4 border-b">
          <CardTitle className="text-base flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-red-600" /> Live Chat & Audience Feedback
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 space-y-4">
          <ScrollArea className="h-56 pr-4">
            <div className="space-y-2">
              {messages.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">
                  No chat messages yet. Interactions will appear here live.
                </p>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`text-sm p-2 rounded-md ${
                      msg.type === "system"
                        ? "bg-amber-50 text-amber-900 border border-amber-200 text-xs font-mono"
                        : "bg-slate-50 border border-slate-100"
                    }`}
                  >
                    <span className="font-semibold text-slate-900 mr-2">{msg.userName}:</span>
                    <span className="text-slate-700">{msg.message}</span>
                    <span className="text-[10px] text-slate-400 ml-2">
                      {new Date(msg.timestamp).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>

          <form onSubmit={handleSendChat} className="flex gap-2 pt-2 border-t">
            <Input
              placeholder="Send message to live chat as Host..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
            />
            <Button type="submit" className="bg-red-600 hover:bg-red-700 text-white">
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
