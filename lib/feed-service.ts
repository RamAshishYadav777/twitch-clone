import { createClient } from "@/lib/supabase/server";

export const getStreams = async () => {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const userId = user?.id;

    let query = supabase
        .from("streams")
        .select("*, user:profiles(*)")
        .eq("is_live", true)
        .order("is_live", { ascending: false })
        .order("created_at", { ascending: false });

    if (userId) {
        query = query.neq("user_id", userId);
    }

    const { data, error } = await query;

    if (error) {
        console.error("[GET_STREAMS_ERROR]", error);
        return [];
    }

    return data;
};
