import { createClient } from "@/lib/supabase/server"
import { KeyCard } from "./_components/key-card"
import { UrlCard } from "./_components/url-card"
import { ConnectModal } from "./_components/connect-modal"

export default async function KeysPage({
    params,
}: {
    params: Promise<{ username: string }>
}) {
    const { username } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return null
    }

    const { data: stream } = await supabase
        .from("streams")
        .select("*")
        .eq("user_id", user.id)
        .single()

    return (
        <div className="p-6">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-2xl font-bold">Keys & URLs</h1>
                <ConnectModal />
            </div>
            <div className="space-y-4">
                <UrlCard value={stream?.server_url || null} />
                <KeyCard value={stream?.stream_key || null} />
            </div>
        </div>
    )
}
