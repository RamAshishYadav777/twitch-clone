"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

export const createPost = async (content: string) => {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        throw new Error("Unauthorized");
    }

    if (!content) {
        throw new Error("Content is required");
    }

    const { data, error } = await supabase.from("posts").insert({
        user_id: user.id,
        content,
    }).select().single();

    if (error) {
        throw new Error("Failed to create post");
    }

    revalidatePath(`/${user.user_metadata.username}`);
    return data;
};

export const deletePost = async (postId: string) => {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        throw new Error("Unauthorized");
    }

    const { error } = await supabase.from("posts").delete().eq("id", postId).eq("user_id", user.id);

    if (error) {
        throw new Error("Failed to delete post");
    }

    revalidatePath(`/${user.user_metadata.username}`);
    return true;
};
