import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

import { ToggleCard } from "./_components/toggle-card";

interface ChatPageProps {
    params: Promise<{
        username: string;
    }>;
};

export default async function ChatPage({
    params,
}: ChatPageProps) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    const { data: stream } = await supabase
        .from("streams")
        .select("*")
        .eq("user_id", user.id)
        .single();

    if (!stream) {
        throw new Error("Stream not found");
    }

    return (
        <div className="p-6">
            <div className="mb-4">
                <h1 className="text-2xl font-bold">
                    Chat Settings
                </h1>
            </div>
            <div className="space-y-4">
                <ToggleCard
                    field="is_chat_enabled"
                    label="Enable Chat"
                    value={stream.is_chat_enabled}
                />
                <ToggleCard
                    field="is_chat_delayed"
                    label="Delay Chat"
                    value={stream.is_chat_delayed}
                />
                <ToggleCard
                    field="is_chat_followers_only"
                    label="Must be following to chat"
                    value={stream.is_chat_followers_only}
                />
            </div>
        </div>
    );
};
