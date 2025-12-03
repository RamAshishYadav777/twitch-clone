"use client";

import { useEffect, useMemo, useState } from "react";
import { ConnectionState, Track } from "livekit-client";
import { useChat, useConnectionState, useRemoteParticipant, useTracks } from "@livekit/components-react";
import { useMediaQuery } from "usehooks-ts";

import { ChatHeader, ChatHeaderSkeleton } from "./chat-header";
import { ChatList, ChatListSkeleton } from "./chat-list";
import { ChatForm, ChatFormSkeleton } from "./chat-form";

import { cn } from "@/lib/utils";

interface ChatProps {
    hostName: string;
    hostIdentity: string;
    viewerName: string;
    isFollowing: boolean;
    isChatEnabled: boolean;
    isChatDelayed: boolean;
    isChatFollowersOnly: boolean;
    isLoggedIn: boolean;
    variant?: "default" | "community";
};

export const Chat = ({
    hostName,
    hostIdentity,
    viewerName,
    isFollowing,
    isChatEnabled,
    isChatDelayed,
    isChatFollowersOnly,
    isLoggedIn,
    variant = "default",
}: ChatProps) => {
    const matches = useMediaQuery('(max-width: 1024px)');
    const isMobile = matches;

    const [value, setValue] = useState("");
    const { chatMessages: messages, send } = useChat();

    const connectionState = useConnectionState();
    const participant = useRemoteParticipant(hostIdentity);

    const tracks = useTracks([
        Track.Source.Camera,
        Track.Source.Microphone,
    ]).filter((track) => track.participant.identity === hostIdentity);

    const isOnline = participant && connectionState === ConnectionState.Connected && tracks.length > 0;

    const isHidden = !isChatEnabled || !isOnline;

    const [isExpanded, setIsExpanded] = useState(true);

    useEffect(() => {
        if (matches) {
            setIsExpanded(false);
        }
    }, [matches]);

    const onExpand = () => {
        setIsExpanded((prev) => !prev);
    };

    const onSubmit = () => {
        if (!send) return;

        send(value);
        setValue("");
    };

    const onChange = (value: string) => {
        setValue(value);
    };

    return (
        <div className={cn(
            "flex flex-col bg-background border-l border-b pt-0 h-[calc(100vh-80px)]",
            variant === "community" && "h-full border-none bg-accent/5"
        )}>
            <ChatHeader />
            {isOnline && (
                <>
                    <ChatList
                        messages={messages}
                        isHidden={isHidden}
                        hostIdentity={hostIdentity}
                    />
                    <ChatForm
                        onSubmit={onSubmit}
                        value={value}
                        onChange={onChange}
                        isHidden={isHidden}
                        isFollowersOnly={isChatFollowersOnly}
                        isDelayed={isChatDelayed}
                        isFollowing={isFollowing}
                        isLoggedIn={isLoggedIn}
                    />
                </>
            )}
        </div>
    );
};

export const ChatSkeleton = () => {
    return (
        <div className="flex flex-col border-l border-b pt-0 h-[calc(100vh-80px)] border-2">
            <ChatHeaderSkeleton />
            <ChatListSkeleton />
            <ChatFormSkeleton />
        </div>
    );
};
