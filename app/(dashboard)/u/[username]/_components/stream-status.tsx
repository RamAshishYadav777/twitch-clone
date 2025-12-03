"use client";

import { useConnectionState, useRemoteParticipant, useTracks } from "@livekit/components-react";
import { ConnectionState, Track } from "livekit-client";

import { LiveBadge } from "@/components/live-badge";
import { Badge } from "@/components/ui/badge";

interface StreamStatusProps {
    hostIdentity: string;
    initialIsLive: boolean;
};

export const StreamStatus = ({
    hostIdentity,
    initialIsLive,
}: StreamStatusProps) => {
    const connectionState = useConnectionState();
    const participant = useRemoteParticipant(hostIdentity);

    const tracks = useTracks([
        Track.Source.Camera,
        Track.Source.Microphone,
    ]).filter((track) => track.participant.identity === hostIdentity);

    if (connectionState === ConnectionState.Connecting || connectionState === ConnectionState.Reconnecting) {
        return (
            <div className="flex items-center gap-x-2">
                <Badge variant="outline" className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20">
                    Connecting
                </Badge>
            </div>
        );
    }

    const isLive = connectionState === ConnectionState.Connected && participant && tracks.length > 0;

    return (
        <div className="flex items-center gap-x-2">
            {isLive ? (
                <div className="flex items-center gap-x-2">
                    <LiveBadge />
                    <p className="text-sm font-semibold">Live</p>
                </div>
            ) : (
                <div className="flex items-center gap-x-2">
                    <Badge variant="secondary" className="bg-muted-foreground/40">
                        Offline
                    </Badge>
                    <p className="text-sm text-muted-foreground font-semibold">Offline</p>
                </div>
            )}
        </div>
    );
};
