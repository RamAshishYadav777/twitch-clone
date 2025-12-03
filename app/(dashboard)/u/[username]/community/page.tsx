import { format } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

import { Button } from "@/components/ui/button";
import { deletePost } from "@/actions/community";
import { PostForm } from "@/app/(browse)/[username]/_components/post-form";

interface CommunityPageProps {
    params: Promise<{
        username: string;
    }>;
};

export default async function CommunityPage({
    params,
}: CommunityPageProps) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    const { data: posts } = await supabase
        .from("posts")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

    return (
        <div className="p-6">
            <div className="mb-4">
                <h1 className="text-2xl font-bold">
                    Community Posts
                </h1>
            </div>
            <div className="mb-6">
                <PostForm />
            </div>
            <div className="space-y-4">
                {!posts || posts.length === 0 ? (
                    <div className="text-muted-foreground text-sm">
                        No posts yet.
                    </div>
                ) : (
                    posts.map((post) => (
                        <div key={post.id} className="group rounded-xl bg-muted p-6 flex flex-col gap-y-2">
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-muted-foreground">
                                    {format(new Date(post.created_at), "dd MMM yyyy, HH:mm")}
                                </p>
                                <form action={async () => {
                                    "use server";
                                    await deletePost(post.id);
                                }}>
                                    <Button variant="destructive" size="sm">
                                        Delete
                                    </Button>
                                </form>
                            </div>
                            <p className="text-sm">
                                {post.content}
                            </p>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};
