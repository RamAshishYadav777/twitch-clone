"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { useLoginModal } from "@/store/use-login-modal";

import { onFollow, onUnfollow } from "@/actions/follow";
import { Button } from "@/components/ui/button";

interface ActionsProps {
    isFollowing: boolean;
    userId: string;
};

export const Actions = ({
    isFollowing,
    userId,
}: ActionsProps) => {
    const loginModal = useLoginModal();
    const [isPending, startTransition] = useTransition();

    const handleFollow = () => {
        startTransition(() => {
            onFollow(userId)
                .then((data) => toast.success(`You are now following`))
                .catch((error) => {
                    if (error.message === "Unauthorized") {
                        loginModal.onOpen();
                    } else {
                        toast.error(error.message || "Something went wrong");
                    }
                });
        });
    };

    const handleUnfollow = () => {
        startTransition(() => {
            onUnfollow(userId)
                .then((data) => toast.success(`You have unfollowed`))
                .catch((error) => {
                    if (error.message === "Unauthorized") {
                        loginModal.onOpen();
                    } else {
                        toast.error(error.message || "Something went wrong");
                    }
                });
        });
    };

    const onClick = () => {
        if (isFollowing) {
            handleUnfollow();
        } else {
            handleFollow();
        }
    };

    return (
        <Button
            disabled={isPending}
            onClick={onClick}
            variant="default"
        >
            {isFollowing ? "Unfollow" : "Follow"}
        </Button>
    );
};
