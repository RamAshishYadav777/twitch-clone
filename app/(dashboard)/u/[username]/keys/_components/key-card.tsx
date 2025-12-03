"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Eye, EyeOff, Copy, Check } from "lucide-react"

interface KeyCardProps {
    value: string | null
}

export const KeyCard = ({ value }: KeyCardProps) => {
    const [show, setShow] = useState(false)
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
                <CardTitle className="text-lg">Stream Key</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex items-center gap-x-2">
                    <div className="relative w-full">
                        <Input
                            type={show ? "text" : "password"}
                            value={value || ""}
                            disabled
                            placeholder="Stream Key"
                        />
                        <Button
                            onClick={() => setShow(!show)}
                            size="sm"
                            variant="ghost"
                            className="absolute right-1 top-1 h-8 w-8 p-0"
                        >
                            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                    </div>
                    <Button onClick={onCopy} disabled={!value} variant="outline" size="sm">
                        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}
