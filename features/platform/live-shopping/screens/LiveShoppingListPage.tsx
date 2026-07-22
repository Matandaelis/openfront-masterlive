"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Video,
  Plus,
  Play,
  Calendar,
  Users,
  Heart,
  Package,
  Eye,
  Radio,
  Clock,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";

interface LiveStreamItem {
  id: string;
  title: string;
  description?: string;
  status: "scheduled" | "live" | "ended";
  channelName: string;
  scheduledAt?: string;
  startedAt?: string;
  endedAt?: string;
  coverImage?: string;
  viewerCount: number;
  likes: number;
  products?: Array<{
    id: string;
    title: string;
    thumbnail?: string;
  }>;
}

interface ProductItem {
  id: string;
  title: string;
  handle?: string;
  thumbnail?: string;
}

export function LiveShoppingListPage() {
  const [streams, setStreams] = useState<LiveStreamItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  // Form states
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [availableProducts, setAvailableProducts] = useState<ProductItem[]>([]);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const fetchStreams = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/live-stream");
      if (res.ok) {
        const data = await res.json();
        setStreams(data.streams || []);
      }
    } catch (err) {
      console.error("Failed to load live streams:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch("/api/graphql", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: `
            query {
              products(take: 50) {
                id
                title
                handle
                thumbnail
              }
            }
          `,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        setAvailableProducts(json.data?.products || []);
      }
    } catch (err) {
      console.error("Failed to fetch products:", err);
    }
  };

  useEffect(() => {
    fetchStreams();
    fetchProducts();
  }, []);

  const handleCreateStream = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      setSubmitting(true);
      const res = await fetch("/api/live-stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : null,
          coverImage,
          productIds: selectedProductIds,
        }),
      });

      if (res.ok) {
        setIsCreateOpen(false);
        setTitle("");
        setDescription("");
        setScheduledAt("");
        setCoverImage("");
        setSelectedProductIds([]);
        fetchStreams();
      }
    } catch (err) {
      console.error("Failed to create stream:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const toggleProductSelection = (id: string) => {
    setSelectedProductIds((prev) =>
      prev.includes(id) ? prev.filter((pId) => pId !== id) : [...prev, id]
    );
  };

  const filteredStreams = streams.filter((stream) => {
    if (activeTab === "live") return stream.status === "live";
    if (activeTab === "scheduled") return stream.status === "scheduled";
    if (activeTab === "ended") return stream.status === "ended";
    return true;
  });

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">Live Shopping</h1>
            <Badge variant="outline" className="bg-red-50 text-red-600 border-red-200 gap-1">
              <Radio className="h-3 w-3 animate-pulse text-red-600" /> Agora Powered
            </Badge>
          </div>
          <p className="text-muted-foreground text-sm mt-1">
            Broadcast live video, interact with shoppers, and pin products to sell in real-time.
          </p>
        </div>

        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white shadow-md">
              <Plus className="h-4 w-4 mr-2" /> Schedule Live Broadcast
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl">
                <Video className="h-5 w-5 text-red-600" /> Create Live Shopping Event
              </DialogTitle>
              <DialogDescription>
                Set up a new live stream broadcast and select products to showcase.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleCreateStream} className="space-y-4 py-2">
              <div className="space-y-2">
                <Label htmlFor="title">Event Title *</Label>
                <Input
                  id="title"
                  placeholder="e.g. Summer Collection Launch & Live Q&A"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Tell viewers what you'll showcase during this broadcast..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="scheduledAt">Scheduled Date & Time</Label>
                  <Input
                    id="scheduledAt"
                    type="datetime-local"
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="coverImage">Cover Image URL</Label>
                  <Input
                    id="coverImage"
                    placeholder="https://images.unsplash.com/..."
                    value={coverImage}
                    onChange={(e) => setCoverImage(e.target.value)}
                  />
                </div>
              </div>

              {/* Product Selection */}
              <div className="space-y-2 pt-2 border-t">
                <Label className="text-sm font-semibold flex items-center justify-between">
                  <span>Featured Products ({selectedProductIds.length} selected)</span>
                </Label>
                <div className="max-h-48 overflow-y-auto border rounded-md p-2 space-y-2 divide-y">
                  {availableProducts.length === 0 ? (
                    <p className="text-xs text-muted-foreground p-2">Loading products...</p>
                  ) : (
                    availableProducts.map((product) => {
                      const isChecked = selectedProductIds.includes(product.id);
                      return (
                        <div
                          key={product.id}
                          className="flex items-center space-x-3 pt-2 first:pt-0 cursor-pointer hover:bg-slate-50 p-1 rounded"
                          onClick={() => toggleProductSelection(product.id)}
                        >
                          <Checkbox checked={isChecked} />
                          {product.thumbnail && (
                            <img
                              src={product.thumbnail}
                              alt={product.title}
                              className="h-8 w-8 rounded object-cover border"
                            />
                          )}
                          <span className="text-sm font-medium text-slate-800">
                            {product.title}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <DialogFooter className="pt-4 border-t">
                <Button variant="outline" type="button" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  {submitting ? "Creating..." : "Create Broadcast"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-4 w-full sm:w-[400px]">
          <TabsTrigger value="all">All ({streams.length})</TabsTrigger>
          <TabsTrigger value="live" className="data-[state=active]:text-red-600">
            Live ({streams.filter((s) => s.status === "live").length})
          </TabsTrigger>
          <TabsTrigger value="scheduled">
            Scheduled ({streams.filter((s) => s.status === "scheduled").length})
          </TabsTrigger>
          <TabsTrigger value="ended">
            Past ({streams.filter((s) => s.status === "ended").length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mx-auto"></div>
              <p className="text-muted-foreground text-sm mt-3">Loading live streams...</p>
            </div>
          ) : filteredStreams.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Video className="h-12 w-12 text-muted-foreground mb-4 opacity-50" />
                <h3 className="font-semibold text-lg">No Live Streams Found</h3>
                <p className="text-muted-foreground text-sm max-w-sm mt-1 mb-4">
                  {activeTab === "all"
                    ? "Get started by scheduling your first live shopping stream."
                    : `No streams currently marked as ${activeTab}.`}
                </p>
                <Button onClick={() => setIsCreateOpen(true)} className="bg-red-600 text-white">
                  <Plus className="h-4 w-4 mr-2" /> Schedule First Broadcast
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredStreams.map((stream) => (
                <Card
                  key={stream.id}
                  className="overflow-hidden group hover:shadow-lg transition-all border-slate-200 flex flex-col justify-between"
                >
                  <div>
                    {/* Cover Preview */}
                    <div className="relative aspect-video bg-slate-900 overflow-hidden">
                      {stream.coverImage ? (
                        <img
                          src={stream.coverImage}
                          alt={stream.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-red-950 text-white">
                          <Radio className="h-10 w-10 text-red-500 opacity-80 mb-1" />
                          <span className="text-xs text-slate-400 font-mono">AGORA RTC</span>
                        </div>
                      )}

                      {/* Status Badge */}
                      <div className="absolute top-3 left-3">
                        {stream.status === "live" && (
                          <Badge className="bg-red-600 text-white animate-pulse flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold shadow">
                            <span className="h-2 w-2 rounded-full bg-white animate-ping"></span>
                            LIVE NOW
                          </Badge>
                        )}
                        {stream.status === "scheduled" && (
                          <Badge variant="secondary" className="bg-amber-100 text-amber-800 border-amber-200">
                            Scheduled
                          </Badge>
                        )}
                        {stream.status === "ended" && (
                          <Badge variant="outline" className="bg-slate-800/80 text-slate-300 border-slate-700">
                            Ended
                          </Badge>
                        )}
                      </div>

                      {/* Viewers & Likes overlay */}
                      <div className="absolute bottom-3 right-3 flex items-center gap-2">
                        <Badge variant="secondary" className="bg-black/60 backdrop-blur-md text-white border-0 text-xs">
                          <Eye className="h-3 w-3 mr-1 text-red-400" /> {stream.viewerCount || 0}
                        </Badge>
                        <Badge variant="secondary" className="bg-black/60 backdrop-blur-md text-white border-0 text-xs">
                          <Heart className="h-3 w-3 mr-1 text-pink-400 fill-pink-400" /> {stream.likes || 0}
                        </Badge>
                      </div>
                    </div>

                    <CardHeader className="p-4 pb-2">
                      <CardTitle className="text-base line-clamp-1 group-hover:text-red-600 transition-colors">
                        {stream.title}
                      </CardTitle>
                      <CardDescription className="text-xs line-clamp-2 mt-1">
                        {stream.description || "No description provided."}
                      </CardDescription>
                    </CardHeader>
                  </div>

                  <CardContent className="p-4 pt-0 space-y-3">
                    {/* Meta info */}
                    <div className="text-xs text-muted-foreground space-y-1.5 pt-2 border-t">
                      {stream.scheduledAt && (
                        <div className="flex items-center gap-1.5 text-slate-600">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          <span>{new Date(stream.scheduledAt).toLocaleString()}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Package className="h-3.5 w-3.5 text-slate-400" />
                        <span>{stream.products?.length || 0} Featured Products</span>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="pt-2 flex items-center gap-2">
                      <Link
                        href={`/dashboard/platform/live-shopping/${stream.id}/studio`}
                        className="flex-1"
                      >
                        <Button
                          size="sm"
                          className="w-full bg-red-600 hover:bg-red-700 text-white font-medium shadow-sm"
                        >
                          <Play className="h-3.5 w-3.5 mr-1.5 fill-white" /> Host Studio
                        </Button>
                      </Link>
                      <Link
                        href={`/live/${stream.id}`}
                        target="_blank"
                        className="flex-shrink-0"
                      >
                        <Button size="sm" variant="outline" title="Preview Customer View">
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
