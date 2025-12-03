"use client";

import { ConnectionState, Track } from "livekit-client";
import { useConnectionState, useRemoteParticipant, useTracks } from "@livekit/components-react";

import { OfflineVideo } from "./offline-video";
import { LiveVideo } from "./live-video";

interface VideoProps {
    hostName: string;
    hostIdentity: string;
    thumbnailUrl?: string | null;
};

export const Video = ({
    hostName,
    hostIdentity,
    thumbnailUrl,
}: VideoProps) => {
    const connectionState = useConnectionState();
    const participant = useRemoteParticipant(hostIdentity);
    const tracks = useTracks([
        Track.Source.Camera,
        Track.Source.Microphone,
    ]).filter((track) => track.participant.identity === hostIdentity);

    let content;

    if (!participant && connectionState === ConnectionState.Connected) {
        content = <OfflineVideo username={hostName} thumbnailUrl={thumbnailUrl} />;
    } else if (!participant || tracks.length === 0) {
        content = <OfflineVideo username={hostName} thumbnailUrl={thumbnailUrl} />;
    } else {
        content = <LiveVideo participant={participant} thumbnailUrl={thumbnailUrl} />;
    }

    return (
        <div className="aspect-video border-b group relative">
            {content}
        </div>
    );
};
