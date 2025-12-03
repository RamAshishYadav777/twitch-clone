import { WifiOff } from "lucide-react";
import Image from "next/image";

interface OfflineVideoProps {
    username: string;
    thumbnailUrl?: string | null;
};

export const OfflineVideo = ({
    username,
    thumbnailUrl,
}: OfflineVideoProps) => {
    return (
        <div className="relative h-full flex flex-col space-y-4 justify-center items-center bg-slate-950 overflow-hidden">
            {thumbnailUrl ? (
                <Image
                    src={thumbnailUrl}
                    alt={username}
                    fill
                    className="object-cover grayscale hover:grayscale-0 transition duration-500"
                    unoptimized
                />
            ) : (
                <>
                    <WifiOff className="h-10 w-10 text-muted-foreground" />
                    <p className="text-muted-foreground">
                        {username} is offline
                    </p>
                </>
            )}
        </div>
    );
};
