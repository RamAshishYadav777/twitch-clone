import { createClient } from "@/lib/supabase/server";

export const isFollowingUser = async (id: string) => {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return false;
    }

    if (user.id === id) {
        return true;
    }

    const { data: follow } = await supabase
        .from("follows")
        .select("*")
        .eq("follower_id", user.id)
        .eq("following_id", id)
        .single();

    return !!follow;
};

export const followUser = async (id: string) => {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        throw new Error("Unauthorized");
    }

    if (user.id === id) {
        throw new Error("Cannot follow yourself");
    }

    const { data: existingFollow } = await supabase
        .from("follows")
        .select("*")
        .eq("follower_id", user.id)
        .eq("following_id", id)
        .single();

    if (existingFollow) {
        throw new Error("Already following");
    }

    const { data: follow, error } = await supabase
        .from("follows")
        .insert({
            follower_id: user.id,
            following_id: id,
        })
        .select()
        .single();

    if (error) {
        throw new Error("Something went wrong");
    }

    return follow;
};

export const unfollowUser = async (id: string) => {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        throw new Error("Unauthorized");
    }

    if (user.id === id) {
        throw new Error("Cannot unfollow yourself");
    }

    const { data: existingFollow } = await supabase
        .from("follows")
        .select("*")
        .eq("follower_id", user.id)
        .eq("following_id", id)
        .single();

    if (!existingFollow) {
        console.log("Not following user:", id);
        throw new Error("Not following");
    }

    const { data: follow, error } = await supabase
        .from("follows")
        .delete()
        .eq("id", existingFollow.id)
        .select()
        .single();

    if (error) {
        console.error("Supabase Delete Error:", error);
        throw new Error(error.message);
    }

    return follow;
};

export const getFollowedUsers = async () => {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return [];
    }

    const { data, error } = await supabase
        .from("follows")
        .select("following:profiles!following_id(*)")
        .eq("follower_id", user.id);

    if (error) {
        console.error("[GET_FOLLOWED_USERS_ERROR]", JSON.stringify(error, null, 2));
        return [];
    }

    // Flatten the response and fetch streams
    // Since we can't easily join streams via follows without explicit FK, 
    // we'll fetch streams separately or rely on client? 
    // Actually, let's try to just return profiles for now. 
    // Ideally we want streams too.

    // Let's try to fetch streams for these users.
    const followedUsers = data.map((f: any) => f.following);

    if (followedUsers.length === 0) {
        return [];
    }

    const userIds = followedUsers.map((u: any) => u.id);

    const { data: streams, error: streamsError } = await supabase
        .from("streams")
        .select("*")
        .in("user_id", userIds);

    if (streamsError) {
        return [];
    }

    // Merge streams into users
    const usersWithStreams = followedUsers.map((user: any) => {
        const stream = streams.find((s: any) => s.user_id === user.id);
        return {
            ...user,
            stream,
        };
    });

    return usersWithStreams;
};
