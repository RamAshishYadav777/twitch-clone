"use client";

import { format } from "date-fns";
import { ReceivedChatMessage } from "@livekit/components-react";

import { stringToColor, cn } from "@/lib/utils";

interface ChatMessageProps {
    data: ReceivedChatMessage;
    hostIdentity: string;
};

export const ChatMessage = ({
    data,
    hostIdentity,
}: ChatMessageProps) => {
    const color = stringToColor(data.from?.name || "");
    const isHost = data.from?.identity === hostIdentity || data.from?.identity === `host-${hostIdentity}`;

    return (
        <div className={cn(
            "flex gap-2 p-2 rounded-md hover:bg-white/5",
            isHost && "border-l-4 border-rose-500 bg-rose-500/10"
        )}>
            <p className="text-sm text-white/40">
                {format(data.timestamp, "HH:mm")}
            </p>
            <div className="flex flex-wrap items-baseline gap-1 grow">
                <p className="text-sm font-semibold whitespace-nowrap">
                    <span className="truncate" style={{ color: color }}>
                        {data.from?.name}
                    </span>:
                </p>
                <p className="text-sm break-all">
                    {data.message}
                </p>
            </div>
        </div>
    );
};
