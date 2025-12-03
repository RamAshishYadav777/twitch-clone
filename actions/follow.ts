"use server";

import { revalidatePath } from "next/cache";

import { followUser, unfollowUser } from "@/lib/follow-service";

export const onFollow = async (id: string) => {
    try {
        const followedUser = await followUser(id);

        revalidatePath("/");

        if (followedUser) {
            revalidatePath(`/${followedUser.following_id}`);
        }

        return followedUser;
    } catch (error: any) {
        console.error("[FOLLOW_ERROR]", error);
        throw new Error(error.message || "Internal Error");
    }
};

export const onUnfollow = async (id: string) => {
    try {
        const unfollowedUser = await unfollowUser(id);

        revalidatePath("/");

        if (unfollowedUser) {
            revalidatePath(`/${unfollowedUser.following_id}`);
        }

        return unfollowedUser;
    } catch (error: any) {
        console.error("[UNFOLLOW_ERROR]", error);
        throw new Error(error.message || "Internal Error");
    }
};
