import { createClient } from "@/lib/supabase/server";

export const getRecommended = async () => {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const userId = user?.id;

    let query = supabase
        .from("streams")
        .select("*, user:profiles(*)")
        .order("is_live", { ascending: false })
        .limit(10);

    if (userId) {
        query = query.neq("user_id", userId);

        const { data: follows } = await supabase
            .from("follows")
            .select("following_id")
            .eq("follower_id", userId);

        if (follows && follows.length > 0) {
            const followedUserIds = follows.map((follow) => follow.following_id);
            query = query.not("user_id", "in", `(${followedUserIds.join(",")})`);
        }
    }

    const { data, error } = await query;

    if (error) {
        console.error("[RECOMMENDED_ERROR]", error);
        return [];
    }

    return data.map((stream) => ({
        ...stream.user,
        stream: {
            is_live: stream.is_live,
        },
    }));
};
