import { createClient } from "@/lib/supabase/server";

export const getEarnings = async (userId: string) => {
    const supabase = await createClient();

    const { data, error } = await supabase
        .from("transactions")
        .select("amount")
        .eq("streamer_id", userId)
        .eq("status", "success");

    if (error) {
        console.error("[ANALYTICS_ERROR]", error);
        return 0;
    }

    const total = data.reduce((acc, curr) => acc + Number(curr.amount), 0);

    return total;
};
