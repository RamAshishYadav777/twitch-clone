import { Suspense } from "react";
import { PostFeed, PostFeedSkeleton } from "./post-feed";
import { PostForm } from "./post-form";

interface CommunityTabProps {
    userId: string;
    isHost: boolean;
};

export const CommunityTab = ({
    userId,
    isHost,
}: CommunityTabProps) => {
    return (
        <div className="p-4">
            {isHost && <PostForm />}
            <Suspense fallback={<PostFeedSkeleton />}>
                <PostFeed userId={userId} isHost={isHost} />
            </Suspense>
        </div>
    );
};
