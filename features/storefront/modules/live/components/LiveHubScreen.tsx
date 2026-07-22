"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Radio,
  Eye,
  Heart,
  Calendar,
  Play,
  Package,
  ArrowRight,
  Bell,
  BadgeCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  ThumbsUp,
  Flame,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";

interface LiveStream {
  id: string;
  title: string;
  description?: string;
  status: "scheduled" | "live" | "ended";
  channelName: string;
  scheduledAt?: string;
  coverImage?: string;
  viewerCount: number;
  likes: number;
  host?: {
    id: string;
    name: string;
  };
  products?: Array<{
    id: string;
    title: string;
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
  }>;
}

export function LiveHubScreen() {
  const params = useParams();
  const countryCode = (params?.countryCode as string) || "us";

  const [streams, setStreams] = useState<LiveStream[]>([]);
  const [loading, setLoading] = useState(true);
  const [notifiedIds, setNotifiedIds] = useState<Record<string, boolean>>({});
  const [showTab, setShowTab] = useState<"popular" | "staffpicks">("popular");

  useEffect(() => {
    const fetchStreams = async () => {
      try {
        const res = await fetch("/api/live-stream");
        if (res.ok) {
          const data = await res.json();
          setStreams(data.streams || []);
        }
      } catch (err) {
        console.error("Error loading streams:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStreams();
  }, []);

  const toggleNotify = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setNotifiedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const getFormattedPrice = (product: any) => {
    const variant = product?.productVariants?.[0];
    const ma = variant?.prices?.[0] || variant?.moneyAmounts?.[0];
    if (ma && ma.amount !== undefined) {
      return `${ma.currency?.symbol || "$"}${(ma.amount / 100).toFixed(2)}`;
    }
    return "$19.99";
  };

  const getScheduledLabel = (s: LiveStream) => {
    if (s.status === "live") return null;
    if (s.status === "ended") return "Replay";
    if (s.scheduledAt) {
      const d = new Date(s.scheduledAt);
      const now = new Date();
      const diffMs = d.getTime() - now.getTime();
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      let dayLabel: string;
      if (diffDays === 0) dayLabel = "Today";
      else if (diffDays === 1) dayLabel = "Tomorrow";
      else
        dayLabel =
          d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      return `${dayLabel} at ${d.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      })}`;
    }
    return null;
  };

  const liveStreams = streams.filter((s) => s.status === "live");
  const scheduledStreams = streams.filter((s) => s.status === "scheduled");
  const endedStreams = streams.filter((s) => s.status === "ended");

  // All shows combined for the "Live & Upcoming Shows" hero carousel
  const heroShows = [...liveStreams, ...scheduledStreams];

  // All products from all streams for the "Shop products" section
  const allProducts = streams.flatMap((s) => (s.products || []).map((p) => ({ ...p, streamId: s.id })));

  return (
    <div className="min-h-screen bg-[#f0f2f5]">
      {/* TalkShop.Live Nav Bar */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-[1400px] mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href={`/${countryCode}/live`} className="font-extrabold text-lg text-gray-900 tracking-tight">
              TalkShopLive<sup className="text-red-600 text-[8px]">●</sup>
            </Link>
            <button className="text-sm font-medium text-gray-600 hover:text-gray-900 hidden md:block">
              About ▾
            </button>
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
            <Button size="icon" variant="ghost" className="text-gray-700">
              <ShoppingBag className="h-5 w-5" />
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

      {/* Hero Section: "Live & Upcoming Shows" */}
      <section className="bg-gradient-to-b from-[#e8ecf2] to-[#f0f2f5] py-12">
        <div className="max-w-[1400px] mx-auto px-4">
          <div className="text-center mb-8">
            <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 tracking-tight">
              Live & Upcoming Shows
            </h1>
            <p className="text-gray-500 mt-2 text-base">Watch live. Shop instantly.</p>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mx-auto" />
              <p className="text-gray-400 text-sm mt-3">Loading shows...</p>
            </div>
          ) : heroShows.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-gray-200 max-w-lg mx-auto">
              <Radio className="h-10 w-10 text-gray-300 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-gray-700">No Live Shows Right Now</h3>
              <p className="text-sm text-gray-400 mt-1">Check back later or browse replays below.</p>
            </div>
          ) : (
            <div className="flex overflow-x-auto gap-6 pb-4 snap-x snap-mandatory scrollbar-thin">
              {heroShows.map((stream) => {
                const schedLabel = getScheduledLabel(stream);
                return (
                  <Link
                    key={stream.id}
                    href={`/${countryCode}/live/${stream.id}`}
                    className="group snap-start"
                  >
                    <div className="flex-shrink-0 w-[320px] sm:w-[380px] bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-shadow">
                      {/* Show Thumbnail */}
                      <div className="relative aspect-video bg-gray-100 overflow-hidden">
                        {stream.coverImage ? (
                          <img
                            src={stream.coverImage}
                            alt={stream.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-red-50">
                            <Radio className="h-12 w-12 text-red-400" />
                          </div>
                        )}

                        {/* Status Badge */}
                        <div className="absolute top-3 right-3">
                          {stream.status === "live" ? (
                            <Badge className="bg-red-600 text-white font-bold text-xs animate-pulse shadow">
                              ● LIVE
                            </Badge>
                          ) : schedLabel ? (
                            <Badge className="bg-white/90 text-gray-700 border border-gray-200 text-xs shadow-sm flex items-center gap-1">
                              📅 {schedLabel}
                            </Badge>
                          ) : null}
                        </div>

                        {/* Viewer Count on Live streams */}
                        {stream.status === "live" && (
                          <div className="absolute top-3 left-3">
                            <Badge className="bg-black/60 text-white text-xs flex items-center gap-1">
                              <Eye className="h-3 w-3" /> {stream.viewerCount || 0}
                            </Badge>
                          </div>
                        )}
                      </div>

                      {/* Show Info Row */}
                      <div className="p-4 flex items-center gap-3">
                        <Avatar className="h-10 w-10 border border-gray-200 flex-shrink-0">
                          <AvatarImage
                            src={`https://api.dicebear.com/7.x/bottts/svg?seed=${stream.host?.name || "host"}`}
                          />
                          <AvatarFallback className="bg-gray-100 text-gray-600 font-bold text-xs">
                            {(stream.host?.name || "H")[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-bold text-gray-900 line-clamp-1 group-hover:text-red-600 transition-colors">
                            {stream.title}
                          </h3>
                          <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                            {stream.host?.name || "Channel Host"}
                            <BadgeCheck className="h-3.5 w-3.5 text-blue-500 fill-blue-500" />
                          </p>
                        </div>

                        <Button
                          size="sm"
                          className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-full px-4 flex items-center gap-1 flex-shrink-0"
                        >
                          <Play className="h-3.5 w-3.5 fill-white" /> Watch
                        </Button>
                      </div>

                      {/* Product thumbnails row */}
                      {stream.products && stream.products.length > 0 && (
                        <div className="px-4 pb-4 flex gap-2 overflow-x-auto">
                          {stream.products.slice(0, 4).map((p) => (
                            <div
                              key={p.id}
                              className="flex-shrink-0 h-16 w-16 rounded-lg border border-gray-200 bg-gray-50 overflow-hidden"
                            >
                              {p.thumbnail ? (
                                <img src={p.thumbnail} alt={p.title} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-300">
                                  <Package className="h-6 w-6" />
                                </div>
                              )}
                            </div>
                          ))}
                          {stream.products.length > 4 && (
                            <div className="flex-shrink-0 h-16 w-16 rounded-lg border border-gray-200 bg-gray-50 flex items-center justify-center text-xs text-gray-400 font-semibold">
                              +{stream.products.length - 4}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* "Shop products" Section */}
      {allProducts.length > 0 && (
        <section className="max-w-[1400px] mx-auto px-4 py-10">
          <h2 className="text-2xl font-extrabold text-gray-900 mb-4">Shop products</h2>

          {/* Filter Tabs */}
          <div className="flex items-center gap-3 mb-6">
            <button
              onClick={() => setShowTab("popular")}
              className={`px-4 py-2 text-sm font-semibold rounded-full flex items-center gap-1.5 transition-colors ${
                showTab === "popular"
                  ? "bg-gray-900 text-white"
                  : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
              }`}
            >
              <Flame className="h-3.5 w-3.5" /> Popular now
            </button>
            <button
              onClick={() => setShowTab("staffpicks")}
              className={`px-4 py-2 text-sm font-semibold rounded-full flex items-center gap-1.5 transition-colors ${
                showTab === "staffpicks"
                  ? "bg-gray-900 text-white"
                  : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
              }`}
            >
              <ThumbsUp className="h-3.5 w-3.5" /> Staff picks
            </button>
          </div>

          {/* Products Grid */}
          <div className="flex overflow-x-auto gap-5 pb-4 scrollbar-thin">
            {allProducts.map((product, i) => (
              <div
                key={`${product.id}-${i}`}
                className="flex-shrink-0 w-52 bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="aspect-square bg-gray-50 overflow-hidden">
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
                <div className="p-3 space-y-2">
                  <h4 className="text-xs font-semibold text-gray-900 line-clamp-2">{product.title}</h4>
                  <p className="text-sm font-bold text-gray-900">{getFormattedPrice(product)}</p>
                  <Button
                    size="sm"
                    className="w-full bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-full"
                  >
                    Add to cart
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* "Watch shows" Section */}
      {endedStreams.length > 0 && (
        <section className="max-w-[1400px] mx-auto px-4 py-10 border-t border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-extrabold text-gray-900">Watch shows</h2>
            <div className="flex items-center gap-3">
              <button
                className={`px-4 py-2 text-sm font-semibold rounded-full flex items-center gap-1.5 bg-gray-900 text-white`}
              >
                <Flame className="h-3.5 w-3.5" /> Popular now
              </button>
              <button
                className={`px-4 py-2 text-sm font-semibold rounded-full flex items-center gap-1.5 bg-white text-gray-600 border border-gray-200 hover:bg-gray-50`}
              >
                <ThumbsUp className="h-3.5 w-3.5" /> Staff picks
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {endedStreams.map((stream) => (
              <Link key={stream.id} href={`/${countryCode}/live/${stream.id}`} className="group block">
                <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-lg transition-shadow">
                  <div className="relative aspect-video bg-gray-100 overflow-hidden">
                    {stream.coverImage ? (
                      <img
                        src={stream.coverImage}
                        alt={stream.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                        <Radio className="h-10 w-10 text-gray-300" />
                      </div>
                    )}

                    <div className="absolute top-3 left-3">
                      <Badge className="bg-gray-700/80 text-white text-xs">Replay</Badge>
                    </div>

                    {stream.viewerCount > 0 && (
                      <div className="absolute top-3 right-3">
                        <Badge className="bg-black/60 text-white text-xs flex items-center gap-1">
                          <Eye className="h-3 w-3" /> {(stream.viewerCount / 1000).toFixed(1)}K
                        </Badge>
                      </div>
                    )}

                    {/* Play button overlay */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20">
                      <div className="h-14 w-14 rounded-full bg-white/90 flex items-center justify-center shadow-lg">
                        <Play className="h-6 w-6 text-gray-900 fill-gray-900 ml-0.5" />
                      </div>
                    </div>
                  </div>

                  <div className="p-4 flex items-center gap-3">
                    <Avatar className="h-9 w-9 border border-gray-200 flex-shrink-0">
                      <AvatarImage
                        src={`https://api.dicebear.com/7.x/bottts/svg?seed=${stream.host?.name || "host"}`}
                      />
                      <AvatarFallback className="bg-gray-100 text-gray-600 font-bold text-xs">
                        {(stream.host?.name || "H")[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-gray-900 line-clamp-1">
                        {stream.title}
                      </h3>
                      <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                        {stream.host?.name || "Channel Host"}
                        <BadgeCheck className="h-3.5 w-3.5 text-blue-500 fill-blue-500" />
                      </p>
                    </div>

                    <Button
                      size="sm"
                      variant="outline"
                      className="ml-auto flex-shrink-0 text-xs font-semibold border-gray-300 text-gray-700 rounded-full"
                    >
                      <Bell className="h-3.5 w-3.5 mr-1" /> Notify
                    </Button>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
