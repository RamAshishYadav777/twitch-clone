"use client"

import { Button } from "@/components/ui/button"
import { LogOut } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

export const Navbar = () => {
    const router = useRouter()
    const supabase = createClient()

    const handleLogout = async () => {
        const { error } = await supabase.auth.signOut()
        if (error) {
            toast.error("Failed to log out")
        } else {
            toast.success("Logged out")
            router.push("/login")
            router.refresh()
        }
    }

    return (
        <nav className="fixed top-0 z-[49] h-20 w-full border-b bg-[#252731] px-2 lg:px-4 flex justify-between items-center shadow-sm">
            <div className="flex items-center gap-x-4">
                <p className="font-semibold text-lg text-white">
                    Creator Dashboard
                </p>
            </div>
            <div className="flex items-center gap-x-4">
                <Button size="sm" variant="ghost" onClick={handleLogout}>
                    <LogOut className="h-5 w-5 mr-2" />
                    Exit
                </Button>
            </div>
        </nav>
    )
}
