import Link from "next/link"
import { LayoutDashboard, Key, MessageSquare, Users } from "lucide-react"
import { Button } from "@/components/ui/button"

interface SidebarProps {
    username: string
}

export const Sidebar = ({ username }: SidebarProps) => {
    return (
        <aside className="fixed left-0 flex flex-col w-60 h-full bg-[#252731] border-r border-[#2D2E35] z-50 pt-20">
            <div className="flex flex-col w-full space-y-2 p-2">
                <Button asChild variant="ghost" className="w-full justify-start">
                    <Link href={`/u/${username}`}>
                        <LayoutDashboard className="h-4 w-4 mr-2" />
                        Stream
                    </Link>
                </Button>
                <Button asChild variant="ghost" className="w-full justify-start">
                    <Link href={`/u/${username}/keys`}>
                        <Key className="h-4 w-4 mr-2" />
                        Keys
                    </Link>
                </Button>
                <Button asChild variant="ghost" className="w-full justify-start">
                    <Link href={`/u/${username}/chat`}>
                        <MessageSquare className="h-4 w-4 mr-2" />
                        Chat
                    </Link>
                </Button>
                <Button asChild variant="ghost" className="w-full justify-start">
                    <Link href={`/u/${username}/community`}>
                        <Users className="h-4 w-4 mr-2" />
                        Community
                    </Link>
                </Button>
            </div>
        </aside>
    )
}
