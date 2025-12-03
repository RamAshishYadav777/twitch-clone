import { createClient } from "@/lib/supabase/server";

import { PostItem } from "./post-item";

interface PostFeedProps {
    userId: string;
    isHost: boolean;
};

export const PostFeed = async ({
    userId,
    isHost,
}: PostFeedProps) => {
    const supabase = await createClient();

    const { data: postsData, error } = await supabase
        .from("posts")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("[POST_FEED_ERROR]", error);
    }

    if (!postsData || postsData.length === 0) {
        return (
            <div className="text-muted-foreground text-sm">
                No posts yet.
            </div>
        );
    }

    let posts = [];

    if (postsData && postsData.length > 0) {
        const userIds = [...new Set(postsData.map((p) => p.user_id))];

        const { data: profiles } = await supabase
            .from("profiles")
            .select("*")
            .in("id", userIds);

        posts = postsData.map((post) => {
            const user = profiles?.find((p) => p.id === post.user_id);
            return {
                ...post,
                user: user || { username: "Unknown", image_url: "" }, // Fallback
            };
        });
    }

    return (
        <div className="space-y-4">
            {posts.map((post) => (
                <PostItem
                    key={post.id}
                    data={post}
                    isHost={isHost}
                />
            ))}
        </div>
    );
};

export const PostFeedSkeleton = () => {
    return (
        <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
                <div key={i} className="p-4 rounded-md border space-y-2">
                    <div className="flex items-center gap-x-2">
                        <div className="h-10 w-10 rounded-full bg-muted animate-pulse" />
                        <div className="space-y-1">
                            <div className="h-4 w-24 bg-muted animate-pulse rounded" />
                            <div className="h-3 w-16 bg-muted animate-pulse rounded" />
                        </div>
                    </div>
                    <div className="h-16 w-full bg-muted animate-pulse rounded" />
                </div>
            ))}
        </div>
    );
};
