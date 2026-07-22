"use client";

import React from "react";
import Link from "next/link";
import { Radio, Eye, Heart, Calendar, Package, Play } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export interface LiveStreamItem {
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

export function LiveShoppingCard({ stream }: { stream: LiveStreamItem }) {
  return (
    <Card className="overflow-hidden group hover:shadow-lg transition-all border-slate-200 flex flex-col justify-between">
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
          <Link href={`/dashboard/platform/live-shopping/${stream.id}/studio`} className="flex-1">
            <Button size="sm" className="w-full bg-red-600 hover:bg-red-700 text-white font-medium shadow-sm">
              <Play className="h-3.5 w-3.5 mr-1.5 fill-white" /> Host Studio
            </Button>
          </Link>
          <Link href={`/live/${stream.id}`} target="_blank" className="flex-shrink-0">
            <Button size="sm" variant="outline" title="Preview Customer View">
              <Eye className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
