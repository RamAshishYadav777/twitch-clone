import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

import { Navbar } from "./_components/navbar"
import { Sidebar } from "@/app/(dashboard)/_components/sidebar"

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect("/login")
    }

    // TODO: Check if user matches the username param to prevent unauthorized access to other dashboards
    // For now, we assume the middleware or page logic handles some of this, but strictly we should check here.

    return (
        <>
            <Navbar />
            <div className="flex h-full pt-20">
                <Sidebar username={user.user_metadata.username} />
                <div className="flex-1 overflow-y-auto p-8 ml-60">
                    {children}
                </div>
            </div>
        </>
    )
}
