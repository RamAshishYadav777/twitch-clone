"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

interface UpdateStreamValues {
    is_chat_enabled?: boolean;
    is_chat_delayed?: boolean;
    is_chat_followers_only?: boolean;
};

export const updateStream = async (values: UpdateStreamValues) => {
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            throw new Error("Unauthorized");
        }

        const { data: stream, error } = await supabase
            .from("streams")
            .update(values)
            .eq("user_id", user.id)
            .select()
            .single();

        if (error) {
            throw new Error("Failed to update stream");
        }

        revalidatePath(`/u/${user.user_metadata.username}/chat`);
        revalidatePath(`/u/${user.user_metadata.username}`);
        revalidatePath(`/${user.user_metadata.username}`);

        return stream;
    } catch (error) {
        throw new Error("Internal Error");
    }
};
