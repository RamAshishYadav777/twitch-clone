"use client";

import { LiveKitRoom } from "@livekit/components-react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { Video } from "./video";
import { Header } from "./header";
import { Chat } from "./chat";

interface StreamPlayerProps {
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
    };
    isFollowing: boolean;
    token: string;
    communityTab: React.ReactNode;
    isLoggedIn: boolean;
};

export const StreamPlayer = ({
    user,
    stream,
    token,
    isFollowing,
    communityTab,
    isLoggedIn,
}: StreamPlayerProps) => {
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
            className="grid grid-cols-1 lg:grid-cols-[1fr_350px] h-full"
        >
            <div className="space-y-4 col-span-1 lg:col-span-1 hidden-scrollbar pb-10 overflow-y-auto">
                <Video
                    hostName={user.username}
                    hostIdentity={user.id}
                    thumbnailUrl={stream.thumbnail_url}
                />
                <Header
                    hostName={user.username}
                    hostIdentity={user.id}
                    viewerIdentity="viewer"
                    imageUrl={user.image_url || ""}
                    isFollowing={isFollowing}
                    name={stream.name}
                />
                <Tabs defaultValue="about" className="px-4">
                    <TabsList>
                        <TabsTrigger value="about">About</TabsTrigger>
                        <TabsTrigger value="community">Community</TabsTrigger>
                    </TabsList>
                    <TabsContent value="about">
                        <div className="text-sm text-muted-foreground">
                            <span className="font-semibold text-primary">{user.bio || "No bio"}</span>
                        </div>
                    </TabsContent>
                    <TabsContent value="community">
                        {communityTab}
                    </TabsContent>
                </Tabs>
            </div>
            <div className="col-span-1 bg-background border-l">
                <Chat
                    viewerName="viewer"
                    hostName={user.username}
                    hostIdentity={user.id}
                    isFollowing={isFollowing}
                    isChatEnabled={true}
                    isChatDelayed={false}
                    isChatFollowersOnly={false}
                    isLoggedIn={isLoggedIn}
                />
            </div>
        </LiveKitRoom>
    );
};
