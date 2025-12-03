"use client";

import { LiveKitRoom } from "@livekit/components-react";

import { Video } from "@/components/stream-player/video";
import { Chat } from "@/components/stream-player/chat";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ThumbnailUpload } from "@/components/thumbnail-upload";
import { StreamStatus } from "./stream-status";

interface StreamManagerProps {
    user: {
        id: string;
        username: string;
        bio: string | null;
        image_url: string | null;
    };
    stream: {
        id: string;
        is_live: boolean;
        thumbnail_url: string | null;
        name: string;
        is_chat_enabled: boolean;
        is_chat_delayed: boolean;
        is_chat_followers_only: boolean;
    };
    token: string;
    isFollowing: boolean;
};

export const StreamManager = ({
    user,
    stream,
    token,
    isFollowing,
}: StreamManagerProps) => {
    if (!token) {
        return (
            <div className="h-full flex flex-col justify-center items-center">
                <p className="text-muted-foreground">Cannot watch stream</p>
            </div>
        );
    }

    return (
        <LiveKitRoom
            token={token}
            serverUrl={process.env.NEXT_PUBLIC_LIVEKIT_WS_URL}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full"
        >
            <div className="col-span-2 space-y-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Live Preview</CardTitle>
                        <StreamStatus hostIdentity={user.id} initialIsLive={stream.is_live} />
                    </CardHeader>
                    <CardContent className="p-0 lg:p-6 pt-0">
                        <div className="aspect-video rounded-xl overflow-hidden border border-border">
                            <Video
                                hostName={user.username}
                                hostIdentity={user.id}
                                thumbnailUrl={stream.thumbnail_url}
                            />
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Thumbnail</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ThumbnailUpload
                            initialUrl={stream.thumbnail_url}
                            streamId={stream.id}
                        />
                    </CardContent>
                </Card>
            </div>
            <div className="col-span-1">
                <Card className="h-full">
                    <CardHeader>
                        <CardTitle>Stream Chat</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0 h-[calc(100%-4rem)]">
                        <Chat
                            viewerName="host"
                            hostName={user.username}
                            hostIdentity={user.id}
                            isFollowing={isFollowing}
                            isChatEnabled={stream.is_chat_enabled}
                            isChatDelayed={stream.is_chat_delayed}
                            isChatFollowersOnly={stream.is_chat_followers_only}
                            isLoggedIn={true}
                            variant="community"
                        />
                    </CardContent>
                </Card>
            </div>
        </LiveKitRoom>
    );
};
