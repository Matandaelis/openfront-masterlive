"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Radio,
  Eye,
  Heart,
  Send,
  ShoppingBag,
  ArrowLeft,
  Check,
  Package,
  X,
  Share2,
  Bell,
  BadgeCheck,
  Minus,
  Plus,
  Trash2,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAddToCart } from "@/features/storefront/lib/hooks/use-cart";

interface StreamData {
  id: string;
  title: string;
  description?: string;
  status: "scheduled" | "live" | "ended";
  channelName: string;
  viewerCount: number;
  likes: number;
  scheduledAt?: string;
  startedAt?: string;
  coverImage?: string;
  host?: {
    id: string;
    name: string;
    email?: string;
  };
  pinnedProduct?: ProductItem | null;
  products?: ProductItem[];
}

interface ProductItem {
  id: string;
  title: string;
  handle?: string;
  thumbnail?: string;
  productVariants?: Array<{
    id: string;
    title: string;
    prices?: Array<{
      amount: number;
      currency?: { symbol: string; code: string };
    }>;
    moneyAmounts?: Array<{
      amount: number;
      currency?: { symbol: string; code: string };
    }>;
  }>;
  productImages?: Array<{
    id: string;
    imagePath?: string;
    altText?: string;
    image?: { url: string };
  }>;
}

interface ChatMessage {
  id: string;
  userName: string;
  message: string;
  timestamp: number;
  type?: "chat" | "reaction" | "system";
}

interface CartItem {
  product: ProductItem;
  quantity: number;
}

export function LiveWatchScreen() {
  const params = useParams();
  const router = useRouter();
  const streamId = params?.id as string;
  const countryCode = (params?.countryCode as string) || "us";

  const [stream, setStream] = useState<StreamData | null>(null);
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [viewerName] = useState("Shopper");
  const [activeTab, setActiveTab] = useState<"more" | "about">("more");
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [selectedQty, setSelectedQty] = useState(1);

  // Cart Drawer State (TalkShop.Live slide-out cart)
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const remoteVideoRef = useRef<HTMLDivElement>(null);
  const agoraClientRef = useRef<any>(null);
  const [streamConnected, setStreamConnected] = useState(false);
  const addToCartMutation = useAddToCart();

  // Fetch Stream Details
  const fetchStreamInfo = async () => {
    try {
      const res = await fetch(`/api/live-stream/${streamId}`);
      if (res.ok) {
        const data = await res.json();
        setStream(data.stream);
        // Auto-select first product in right panel
        if (data.stream?.products?.length > 0) {
          setSelectedProduct(data.stream.products[0]);
        }
      }
    } catch (err) {
      console.error("Error loading stream:", err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Chat & Real-Time Sync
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
    } catch {}
  };

  useEffect(() => {
    if (streamId) fetchStreamInfo();
  }, [streamId]);

  useEffect(() => {
    if (!streamId) return;
    const interval = setInterval(fetchChat, 2500);
    return () => clearInterval(interval);
  }, [streamId]);

  // Agora Remote Subscriber
  useEffect(() => {
    if (!stream?.channelName) return;

    const joinAgoraStream = async () => {
      try {
        const tokenRes = await fetch(
          `/api/agora/token?channelName=${encodeURIComponent(stream.channelName)}&role=subscriber`
        );
        const tokenData = await tokenRes.json();
        const appId = tokenData.appId || process.env.NEXT_PUBLIC_AGORA_APP_ID || "";

        if (appId) {
          const AgoraRTC = (await import("agora-rtc-sdk-ng")).default;
          const client = AgoraRTC.createClient({ mode: "live", codec: "vp8" });
          agoraClientRef.current = client;
          await client.setClientRole("audience");

          client.on("user-published", async (user: any, mediaType: string) => {
            await client.subscribe(user, mediaType);
            if (mediaType === "video" && remoteVideoRef.current) {
              user.videoTrack.play(remoteVideoRef.current);
              setStreamConnected(true);
            }
            if (mediaType === "audio") {
              user.audioTrack.play();
            }
          });

          client.on("user-unpublished", (_user: any, mediaType: string) => {
            if (mediaType === "video") setStreamConnected(false);
          });

          // Agora Critical Rule #5: Handle token renewal
          client.on("token-privilege-will-expire", async () => {
            try {
              const renewRes = await fetch(
                `/api/agora/token?channelName=${encodeURIComponent(stream.channelName)}&role=subscriber`
              );
              const renewData = await renewRes.json();
              if (renewData.token) {
                await client.renewToken(renewData.token);
              }
            } catch (renewErr) {
              console.warn("Token renewal failed:", renewErr);
            }
          });

          await client.join(appId, stream.channelName, tokenData.token || null, null);
        }
      } catch (err) {
        console.warn("Agora remote stream fallback:", err);
      }
    };

    joinAgoraStream();
    return () => {
      if (agoraClientRef.current) {
        agoraClientRef.current.leave();
        agoraClientRef.current = null;
      }
    };
  }, [stream?.channelName]);

  // Chat send
  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    try {
      await fetch(`/api/live-stream/${streamId}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userName: viewerName, message: chatInput, type: "chat" }),
      });
      setChatInput("");
      fetchChat();
    } catch {}
  };

  // Price helper
  const getFormattedPrice = (product: ProductItem) => {
    const variant = product?.productVariants?.[0];
    const ma = variant?.prices?.[0] || variant?.moneyAmounts?.[0];
    if (ma && ma.amount !== undefined) {
      return `${ma.currency?.symbol || "$"}${(ma.amount / 100).toFixed(2)}`;
    }
    return "$19.99";
  };

  const getRawPrice = (product: ProductItem): number => {
    const variant = product?.productVariants?.[0];
    const ma = variant?.prices?.[0] || variant?.moneyAmounts?.[0];
    return ma?.amount ? ma.amount / 100 : 19.99;
  };

  // TalkShop.Live "Add to Cart" with cart slide drawer
  const handleAddToCart = async (product: ProductItem) => {
    // Add to local cart drawer
    setCartItems((prev) => {
      const existing = prev.find((c) => c.product.id === product.id);
      if (existing) {
        return prev.map((c) =>
          c.product.id === product.id ? { ...c, quantity: c.quantity + selectedQty } : c
        );
      }
      return [...prev, { product, quantity: selectedQty }];
    });
    setCartOpen(true);

    // Also add to OpenFront cart via mutation
    const variantId = product.productVariants?.[0]?.id || product.id;
    try {
      await addToCartMutation.mutateAsync({ variantId, quantity: selectedQty });
    } catch (err) {
      console.error("Cart mutation error:", err);
    }
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((c) =>
          c.product.id === productId ? { ...c, quantity: Math.max(0, c.quantity + delta) } : c
        )
        .filter((c) => c.quantity > 0)
    );
  };

  const removeCartItem = (productId: string) => {
    setCartItems((prev) => prev.filter((c) => c.product.id !== productId));
  };

  const cartSubtotal = cartItems.reduce(
    (sum, item) => sum + getRawPrice(item.product) * item.quantity,
    0
  );

  // Share handler
  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: stream?.title,
        url: window.location.href,
      });
    } else {
      await navigator.clipboard.writeText(window.location.href);
    }
  };

  // Formatted date
  const getScheduledLabel = () => {
    if (stream?.status === "live") return null;
    if (stream?.scheduledAt) {
      const d = new Date(stream.scheduledAt);
      return d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }) + " at " + d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    }
    return stream?.status === "ended" ? "Replay" : null;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center space-y-3">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mx-auto" />
          <p className="text-gray-500 text-sm">Loading stream...</p>
        </div>
      </div>
    );
  }

  if (!stream) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-2xl font-bold text-gray-900">Show Not Found</h2>
        <p className="text-gray-500 text-sm mt-2">This live event is unavailable.</p>
        <Link href={`/${countryCode}/live`} className="mt-6">
          <Button className="bg-red-600 hover:bg-red-700 text-white">Back to Shows</Button>
        </Link>
      </div>
    );
  }

  const scheduledLabel = getScheduledLabel();

  return (
    <div className="min-h-screen bg-[#f0f2f5]">
      {/* TalkShop.Live Nav Bar */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-[1400px] mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href={`/${countryCode}/live`} className="font-extrabold text-lg text-gray-900 tracking-tight">
              TalkShopLive<sup className="text-red-600 text-[8px]">●</sup>
            </Link>
          </div>
          <div className="flex-1 max-w-xl mx-8 hidden md:block">
            <Input
              placeholder="Search for products, shows, channels and more"
              className="bg-gray-100 border-gray-200 text-sm h-9 rounded-full px-4"
              readOnly
            />
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" className="border-gray-300 text-gray-700 text-xs font-semibold">
              Sign in
            </Button>
            <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-full px-5">
              Sign up
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="relative text-gray-700"
              onClick={() => cartItems.length > 0 && setCartOpen(true)}
            >
              <ShoppingBag className="h-5 w-5" />
              {cartItems.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-600 text-white rounded-full h-4 w-4 text-[10px] font-bold flex items-center justify-center">
                  {cartItems.reduce((s, c) => s + c.quantity, 0)}
                </span>
              )}
            </Button>
          </div>
        </div>
        {/* Category Tabs */}
        <div className="max-w-[1400px] mx-auto px-4 flex items-center gap-6 h-10 text-sm border-t border-gray-100">
          {["Books", "Music", "Electronics", "Beauty", "Autographed"].map((cat) => (
            <button key={cat} className="text-gray-600 hover:text-gray-900 font-medium transition-colors">
              {cat}
            </button>
          ))}
        </div>
      </header>

      {/* Main 2-Column Layout */}
      <main className="max-w-[1400px] mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Video Player + Host Info + Product Carousel */}
        <div className="lg:col-span-8 space-y-5">
          {/* Video Player */}
          <div className="relative aspect-video bg-black rounded-xl overflow-hidden shadow-lg">
            <div ref={remoteVideoRef} className="absolute inset-0 w-full h-full" />

            {!streamConnected && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-blue-100 via-white to-blue-50 z-10">
                {stream.coverImage ? (
                  <img
                    src={stream.coverImage}
                    alt={stream.title}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : (
                  <div className="relative z-20 text-center space-y-3 p-6">
                    <Radio className="h-16 w-16 text-red-500 mx-auto" />
                    <h2 className="text-xl font-bold text-gray-900">{stream.title}</h2>
                    <p className="text-gray-500 text-sm">
                      {stream.status === "live"
                        ? "Connecting to live video..."
                        : stream.status === "scheduled"
                        ? "Stream has not started yet"
                        : "Watch replay"}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Status Badge on Video */}
            <div className="absolute top-3 right-3 z-20">
              {stream.status === "live" ? (
                <Badge className="bg-red-600 text-white font-bold text-xs shadow px-2.5 py-1">
                  ● LIVE
                </Badge>
              ) : stream.status === "ended" ? (
                <Badge className="bg-gray-700/80 text-white text-xs">Replay</Badge>
              ) : (
                <Badge className="bg-blue-600/90 text-white text-xs flex items-center gap-1">
                  <span>📅</span> Upcoming
                </Badge>
              )}
            </div>

            {stream.status === "live" && (
              <div className="absolute top-3 left-3 z-20">
                <Badge className="bg-black/60 text-white text-xs flex items-center gap-1">
                  <Eye className="h-3 w-3" /> {stream.viewerCount || 0}
                </Badge>
              </div>
            )}
          </div>

          {/* Host Info Row */}
          <div className="flex items-center justify-between flex-wrap gap-3 bg-white p-4 rounded-xl border border-gray-200">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10 border border-gray-200">
                <AvatarImage
                  src={`https://api.dicebear.com/7.x/bottts/svg?seed=${stream.host?.name || "host"}`}
                />
                <AvatarFallback className="bg-gray-100 text-gray-600 font-bold text-xs">
                  {(stream.host?.name || "H")[0]}
                </AvatarFallback>
              </Avatar>
              <div>
                {scheduledLabel && (
                  <p className="text-xs text-gray-500 flex items-center gap-1">
                    📅 {scheduledLabel}
                  </p>
                )}
                <h2 className="font-bold text-gray-900 text-sm">{stream.title}</h2>
                <p className="text-xs text-gray-500 flex items-center gap-1">
                  {stream.host?.name || "Channel Host"}
                  <BadgeCheck className="h-3.5 w-3.5 text-blue-500 fill-blue-500" />
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleShare}
                className="border-gray-300 text-gray-700 text-xs font-semibold flex items-center gap-1.5"
              >
                <Share2 className="h-3.5 w-3.5" /> Share
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="border-gray-300 text-gray-700 text-xs font-semibold flex items-center gap-1.5"
              >
                <Bell className="h-3.5 w-3.5" /> Notify me
              </Button>
            </div>
          </div>

          {/* Featured Products Horizontal Carousel */}
          {stream.products && stream.products.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex overflow-x-auto gap-4 pb-2 scrollbar-thin">
                {stream.products.map((product) => (
                  <div
                    key={product.id}
                    onClick={() => setSelectedProduct(product)}
                    className={`flex-shrink-0 w-56 border rounded-xl p-3 cursor-pointer transition-all hover:shadow-md ${
                      selectedProduct?.id === product.id
                        ? "border-red-500 bg-red-50/50"
                        : "border-gray-200 bg-white"
                    }`}
                  >
                    <div className="aspect-square rounded-lg bg-gray-50 overflow-hidden mb-2">
                      {product.thumbnail ? (
                        <img
                          src={product.thumbnail}
                          alt={product.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-300">
                          <Package className="h-10 w-10" />
                        </div>
                      )}
                    </div>
                    <h4 className="text-xs font-semibold text-gray-900 line-clamp-2">{product.title}</h4>
                    <p className="text-sm font-bold text-gray-900 mt-1">{getFormattedPrice(product)}</p>
                    <Button
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddToCart(product);
                      }}
                      className="w-full mt-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-full"
                    >
                      Shop
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Tabs (More / About) + Product Details Panel */}
        <div className="lg:col-span-4 space-y-0">
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            {/* Tab Header */}
            <div className="flex border-b border-gray-200">
              <button
                onClick={() => setActiveTab("more")}
                className={`flex-1 py-3 text-sm font-semibold text-center transition-colors ${
                  activeTab === "more"
                    ? "text-gray-900 border-b-2 border-gray-900"
                    : "text-gray-400 hover:text-gray-600"
                }`}
              >
                📄 More
              </button>
              <button
                onClick={() => setActiveTab("about")}
                className={`flex-1 py-3 text-sm font-semibold text-center transition-colors ${
                  activeTab === "about"
                    ? "text-gray-900 border-b-2 border-gray-900"
                    : "text-gray-400 hover:text-gray-600"
                }`}
              >
                ℹ️ About
              </button>
            </div>

            {/* Tab Content */}
            <div className="p-4">
              {activeTab === "more" ? (
                selectedProduct ? (
                  <div className="space-y-4">
                    {/* Product Image */}
                    <div className="aspect-square rounded-lg bg-gray-50 overflow-hidden border border-gray-200">
                      {selectedProduct.thumbnail ? (
                        <img
                          src={selectedProduct.thumbnail}
                          alt={selectedProduct.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-300">
                          <Package className="h-16 w-16" />
                        </div>
                      )}
                    </div>

                    {/* Product Info */}
                    <div>
                      <h3 className="font-bold text-gray-900 text-base">{selectedProduct.title}</h3>
                      <p className="text-xs text-gray-500 mt-0.5">
                        By {stream.host?.name || "Channel Host"}
                      </p>
                      <p className="text-xl font-extrabold text-gray-900 mt-2">
                        {getFormattedPrice(selectedProduct)}
                      </p>
                    </div>

                    {/* Quantity Selector */}
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setSelectedQty(Math.max(1, selectedQty - 1))}
                        className="h-9 w-9 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 text-gray-600"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="text-base font-bold text-gray-900 w-6 text-center">{selectedQty}</span>
                      <button
                        onClick={() => setSelectedQty(selectedQty + 1)}
                        className="h-9 w-9 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 text-gray-600"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Add to Cart CTA */}
                    <Button
                      onClick={() => handleAddToCart(selectedProduct)}
                      className="w-full bg-red-600 hover:bg-red-700 text-white font-bold text-sm py-2.5 rounded-full"
                    >
                      Add to Cart
                    </Button>

                    {/* Shipping / Availability info */}
                    <div className="text-xs text-gray-500 space-y-1.5 border-t border-gray-100 pt-3">
                      <p className="flex items-center gap-1.5">🚚 Ships in 3-5 business days</p>
                      <p className="flex items-center gap-1.5">📍 Available in United States</p>
                    </div>

                    {/* Product Details Collapsible */}
                    <div className="border-t border-gray-100 pt-3">
                      <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                        Product Details
                      </h4>
                      <p className="text-xs text-gray-500 leading-relaxed">
                        {stream.description || "View this product during the live show to learn more about its features and ask questions to the host."}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-400 text-sm text-center py-10">
                    No products showcased in this stream yet.
                  </p>
                )
              ) : (
                /* About Tab */
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12 border border-gray-200">
                      <AvatarImage
                        src={`https://api.dicebear.com/7.x/bottts/svg?seed=${stream.host?.name || "host"}`}
                      />
                      <AvatarFallback className="bg-gray-100 text-gray-600 font-bold">
                        {(stream.host?.name || "H")[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-bold text-gray-900 flex items-center gap-1">
                        {stream.host?.name || "Channel Host"}
                        <BadgeCheck className="h-4 w-4 text-blue-500 fill-blue-500" />
                      </h3>
                      <p className="text-xs text-gray-500">Official TalkShop Channel</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {stream.description || "Welcome to this TalkShop Live channel! Watch shows, discover products, and shop instantly without leaving the stream."}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* TalkShop.Live Cart Slide-Out Drawer */}
      {cartOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/30 z-50 transition-opacity"
            onClick={() => setCartOpen(false)}
          />

          {/* Drawer */}
          <div className="fixed top-0 right-0 h-full w-full max-w-[420px] bg-white z-50 shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
            {/* Drawer Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
              <h2 className="font-bold text-lg text-gray-900">
                Cart ({cartItems.reduce((s, c) => s + c.quantity, 0)} Item
                {cartItems.reduce((s, c) => s + c.quantity, 0) !== 1 ? "s" : ""})
              </h2>
              <button onClick={() => setCartOpen(false)} className="text-gray-500 hover:text-gray-900">
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Info Banner */}
            <div className="px-5 py-3 bg-gray-50 border-b border-gray-100 text-xs text-gray-500 flex items-start gap-2">
              <span className="text-blue-500 text-base leading-none">ℹ️</span>
              <span>
                Shipping, taxes, and processing will be calculated after you submit your shipping
                address or choose Apple Pay.
              </span>
            </div>

            {/* Cart Items */}
            <ScrollArea className="flex-1 px-5 py-4">
              {cartItems.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-10">Your cart is empty.</p>
              ) : (
                <div className="space-y-5">
                  {cartItems.map((item) => (
                    <div key={item.product.id} className="space-y-3">
                      {/* Order Summary Row */}
                      <div className="flex gap-3">
                        <div className="h-20 w-20 rounded-lg bg-gray-50 border border-gray-200 overflow-hidden flex-shrink-0">
                          {item.product.thumbnail ? (
                            <img
                              src={item.product.thumbnail}
                              alt={item.product.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-300">
                              <Package className="h-8 w-8" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-semibold text-gray-900 line-clamp-2">
                            {item.product.title}
                          </h4>
                          <p className="text-xs text-gray-500 mt-0.5">
                            By {stream.host?.name || "Seller"}
                          </p>
                          <p className="text-base font-bold text-gray-900 mt-1">
                            {getFormattedPrice(item.product)}
                          </p>
                        </div>
                      </div>

                      {/* Quantity + Remove */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateCartQty(item.product.id, -1)}
                            className="h-8 w-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                          >
                            <Minus className="h-3.5 w-3.5 text-gray-600" />
                          </button>
                          <span className="text-sm font-bold text-gray-900 w-6 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateCartQty(item.product.id, 1)}
                            className="h-8 w-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                          >
                            <Plus className="h-3.5 w-3.5 text-gray-600" />
                          </button>
                        </div>
                        <button
                          onClick={() => removeCartItem(item.product.id)}
                          className="text-gray-400 hover:text-red-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="border-b border-gray-100" />
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>

            {/* Cart Totals & Checkout */}
            {cartItems.length > 0 && (
              <div className="border-t border-gray-200 px-5 py-4 space-y-3 bg-white">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-gray-700">
                    <span>Subtotal</span>
                    <span className="font-semibold">${cartSubtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Shipping</span>
                    <span>-</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Taxes</span>
                    <span>-</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Processing</span>
                    <span>-</span>
                  </div>
                  <div className="flex justify-between font-bold text-gray-900 border-t border-gray-200 pt-2 text-base">
                    <span>Estimated Total</span>
                    <span>${cartSubtotal.toFixed(2)}</span>
                  </div>
                </div>

                <Button
                  onClick={() => router.push(`/${countryCode}/checkout`)}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-bold text-sm py-3 rounded-full"
                >
                  Checkout ({cartItems.reduce((s, c) => s + c.quantity, 0)} Item
                  {cartItems.reduce((s, c) => s + c.quantity, 0) !== 1 ? "s" : ""})
                </Button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
