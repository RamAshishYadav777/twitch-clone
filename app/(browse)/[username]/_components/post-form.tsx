"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { createPost } from "@/actions/community";

export const PostForm = () => {
    const [isPending, startTransition] = useTransition();
    const [content, setContent] = useState("");

    const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!content) return;

        startTransition(() => {
            createPost(content)
                .then(() => {
                    toast.success("Post created");
                    setContent("");
                })
                .catch(() => toast.error("Something went wrong"));
        });
    };

    return (
        <form onSubmit={onSubmit} className="mb-6 space-y-4">
            <Textarea
                placeholder="Say something to your community..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                disabled={isPending}
                className="resize-none"
            />
            <div className="flex justify-end">
                <Button disabled={isPending || !content} type="submit" variant="default">
                    Post
                </Button>
            </div>
        </form>
    );
};
