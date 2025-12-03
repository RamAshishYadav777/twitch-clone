import { createClient } from "@/lib/supabase/server";

export const getSearch = async (term?: string) => {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const userId = user?.id;

    let query = supabase
        .from("streams")
        .select("*, user:profiles(*)")
        .order("is_live", { ascending: false })
        .order("created_at", { ascending: false });

    if (userId) {
        query = query.neq("user_id", userId);
    }

    const { data, error } = await query;

    if (error) {
        console.error("[GET_SEARCH_ERROR]", error);
        return [];
    }

    if (!term) {
        return data;
    }

    const filteredData = data.filter((stream) => {
        const matchesName = stream.name.toLowerCase().includes(term.toLowerCase());
        const matchesUsername = stream.user.username.toLowerCase().includes(term.toLowerCase());
        return matchesName || matchesUsername;
    });

    return filteredData;
};
