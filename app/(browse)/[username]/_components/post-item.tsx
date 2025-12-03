"use client";

import { formatDistanceToNow } from "date-fns";
import { Trash } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/user-avatar";
import { deletePost } from "@/actions/community";

interface PostItemProps {
    data: {
        id: string;
        content: string;
        created_at: string;
        user: {
            username: string;
            image_url: string;
        };
    };
    isHost: boolean;
};

export const PostItem = ({
    data,
    isHost,
}: PostItemProps) => {
    const [isPending, startTransition] = useTransition();

    const onDelete = () => {
        startTransition(() => {
            deletePost(data.id)
                .then(() => toast.success("Post deleted"))
                .catch(() => toast.error("Something went wrong"));
        });
    };

    return (
        <div className="border rounded-md p-4 space-y-4">
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-x-3">
                    <UserAvatar
                        username={data.user.username}
                        imageUrl={data.user.image_url}
                        size="default"
                    />
                    <div className="space-y-1">
                        <p className="text-sm font-semibold">
                            {data.user.username}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(data.created_at), { addSuffix: true })}
                        </p>
                    </div>
                </div>
                {isHost && (
                    <Button
                        disabled={isPending}
                        onClick={onDelete}
                        variant="ghost"
                        size="icon"
                        className="h-auto w-auto p-2"
                    >
                        <Trash className="h-4 w-4" />
                    </Button>
                )}
            </div>
            <p className="text-sm text-muted-foreground">
                {data.content}
            </p>
        </div>
    );
};
