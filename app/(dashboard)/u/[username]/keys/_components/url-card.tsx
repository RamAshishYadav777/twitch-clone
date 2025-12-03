"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Copy, Check } from "lucide-react"

interface UrlCardProps {
    value: string | null
}

export const UrlCard = ({ value }: UrlCardProps) => {
    const [copied, setCopied] = useState(false)

    const onCopy = () => {
        if (!value) return
        navigator.clipboard.writeText(value)
        setCopied(true)
        setTimeout(() => setCopied(false), 1000)
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-lg">Server URL</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex items-center gap-x-2">
                    <Input value={value || ""} disabled placeholder="Server URL" />
                    <Button onClick={onCopy} disabled={!value} variant="outline" size="sm">
                        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}
