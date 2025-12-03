import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { createViewerToken } from "@/lib/token"
import { getEarnings } from "@/lib/analytics-service"
import { StreamManager } from "./_components/stream-manager"
import { UserAvatar } from "@/components/user-avatar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { IndianRupee } from "lucide-react"

export default async function DashboardPage({
    params,
}: {
    params: Promise<{ username: string }>
}) {
    const { username } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect("/login")
    }

    const [profileResult, streamResult, earnings] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).single(),
        supabase.from("streams").select("*").eq("user_id", user.id).single(),
        getEarnings(user.id),
    ]);

    const profile = profileResult.data;
    const stream = streamResult.data;

    const token = await createViewerToken(user.id, `host-${user.id}`, profile.username);

    return (
        <div className="flex flex-col gap-y-4 p-6 h-full">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-x-4">
                    <UserAvatar
                        username={profile.username}
                        imageUrl={profile.image_url}
                        size="lg"
                    />
                    <div className="space-y-1">
                        <h1 className="text-2xl font-bold">
                            Welcome back, {profile.username}!
                        </h1>
                        <p className="text-muted-foreground text-sm">
                            Here&apos;s what&apos;s happening with your channel.
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Earnings
                        </CardTitle>
                        <IndianRupee className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">₹{earnings}</div>
                        <p className="text-xs text-muted-foreground">
                            Lifetime earnings from donations
                        </p>
                    </CardContent>
                </Card>
            </div>

            <h2 className="text-xl font-bold mb-4">Stream Manager</h2>
            <StreamManager
                user={profile}
                stream={stream}
                token={token}
                isFollowing={true}
            />
        </div>
    )
}
