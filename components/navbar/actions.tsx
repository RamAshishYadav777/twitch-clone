import Link from "next/link";
import { Clapperboard } from "lucide-react";



import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { UserAvatar } from "@/components/user-avatar";

export const Actions = async () => {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    return (
        <div className="flex items-center justify-end gap-x-2 ml-4 lg:ml-0">
            {!user && (
                <Button size="sm" variant="default" asChild>
                    <Link href="/login">
                        Login
                    </Link>
                </Button>
            )}
            {!!user && (
                <div className="flex items-center gap-x-4">
                    <Button
                        size="sm"
                        variant="ghost"
                        className="text-muted-foreground hover:text-primary"
                        asChild
                    >
                        <Link href={`/u/${user.user_metadata.username}`}>
                            <Clapperboard className="h-5 w-5 lg:mr-2" />
                            <span className="hidden lg:block">
                                Dashboard
                            </span>
                        </Link>
                    </Button>
                    <UserAvatar
                        username={user.user_metadata.username}
                        imageUrl={user.user_metadata.image_url}
                    />
                </div>
            )}
        </div>
    );
};
