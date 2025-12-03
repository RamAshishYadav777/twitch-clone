"use client";

import { UserIcon } from "lucide-react";
import {
    useConnectionState,
    useRemoteParticipant,
    useRemoteParticipants,
    useTracks
} from "@livekit/components-react";
import { ConnectionState, Track } from "livekit-client";

import { UserAvatar } from "@/components/user-avatar";
import { VerifiedMark } from "@/components/verified-mark";

import { Actions } from "@/components/actions";
import { DonateModal } from "./donate-modal";

interface HeaderProps {
    hostName: string;
    hostIdentity: string;
    viewerIdentity: string;
    imageUrl: string;
    isFollowing: boolean;
    name: string;
};

export const Header = ({
    hostName,
    hostIdentity,
    viewerIdentity,
    imageUrl,
    isFollowing,
    name,
}: HeaderProps) => {
    const participants = useRemoteParticipants();
    const participantCount = participants.length - 1; // Subtract host

    const connectionState = useConnectionState();
    const participant = useRemoteParticipant(hostIdentity);

    const tracks = useTracks([
        Track.Source.Camera,
        Track.Source.Microphone,
    ]).filter((track) => track.participant.identity === hostIdentity);

    const isLive = connectionState === ConnectionState.Connected && participant && tracks.length > 0;

    return (
        <div className="flex flex-col lg:flex-row gap-y-4 lg:gap-y-0 items-start justify-between px-4">
            <div className="flex items-center gap-x-3">
                <UserAvatar
                    imageUrl={imageUrl}
                    username={hostName}
                    size="lg"
                    isLive={isLive}
                    showBadge
                />
                <div className="space-y-1">
                    <div className="flex items-center gap-x-2">
                        <h2 className="text-lg font-semibold">
                            {hostName}
                        </h2>
                        <VerifiedMark />
                    </div>
                    <p className="text-sm font-semibold">
                        {name}
                    </p>
                    {isFollowing && (
                        <div className="flex gap-x-1 items-center font-semibold text-xs text-muted-foreground">
                            <UserIcon className="h-4 w-4" />
                            <p>Following</p>
                        </div>
                    )}
                </div>
            </div>
            <div className="flex flex-col gap-y-2">
                <div className="flex gap-x-2">
                    <DonateModal
                        streamerId={hostIdentity}
                        streamerName={hostName}
                    />
                    <Actions
                        isFollowing={isFollowing}
                        userId={hostIdentity}
                    />
                </div>
                <div className="flex items-center gap-x-2 self-end">
                    <UserIcon className="h-4 w-4 text-rose-500" />
                    <p className="text-sm font-semibold text-rose-500">
                        {participantCount} {participantCount === 1 ? "viewer" : "viewers"}
                    </p>
                </div>
            </div>
        </div>
    );
};
