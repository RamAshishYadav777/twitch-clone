"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"

export const ConnectModal = () => {
    const [isLoading, setIsLoading] = useState(false)
    const router = useRouter()

    const onGenerate = async () => {
        setIsLoading(true)
        try {
            const response = await fetch("/api/ingress", {
                method: "POST",
                body: JSON.stringify({ ingressType: 0 }), // RTMP
            })

            if (!response.ok) {
                throw new Error("Failed to generate")
            }

            toast.success("Ingress generated")
            router.refresh()
        } catch (error) {
            toast.error("Something went wrong")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Button onClick={onGenerate} disabled={isLoading} variant="default">
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Generate Connection
        </Button>
    )
}
