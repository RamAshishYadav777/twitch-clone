import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createViewerToken } from "@/lib/token";
import { StreamPlayer } from "@/components/stream-player";
import { isFollowingUser } from "@/lib/follow-service";
import { CommunityTab } from "./_components/community-tab";

interface UserPageProps {
    params: Promise<{
        username: string;
    }>;
};

export default async function UserPage({
    params,
}: UserPageProps) {
    const { username } = await params;
    const supabase = await createClient();

    const [userResult, authResult] = await Promise.all([
        supabase.from("profiles").select("*").eq("username", username).single(),
        supabase.auth.getUser(),
    ]);

    const user = userResult.data;
    const currentUser = authResult.data.user;

    if (!user) {
        notFound();
    }

    const [streamResult, isFollowing, currentUserProfileResult] = await Promise.all([
        supabase.from("streams").select("*").eq("user_id", user.id).single(),
        isFollowingUser(user.id),
        currentUser ? supabase.from("profiles").select("*").eq("id", currentUser.id).single() : Promise.resolve({ data: null }),
    ]);

    const stream = streamResult.data;
    const currentUserProfile = currentUserProfileResult.data;

    if (!stream) {
        notFound();
    }

    let identity;
    let name;

    if (currentUserProfile) {
        identity = currentUserProfile.id;
        name = currentUserProfile.username;
    }

    const token = await createViewerToken(user.id, identity, name);

    return (
        <div className="h-full">
            <StreamPlayer
                user={user}
                stream={stream}
                token={token}
                isFollowing={isFollowing}
                communityTab={
                    <CommunityTab
                        userId={user.id}
                        isHost={user.id === (await supabase.auth.getUser()).data.user?.id}
                    />
                }
                isLoggedIn={!!currentUser}
            />
        </div>
    );
}
