"use client";

import { Skeleton } from "@/components/ui/skeleton";

export const ChatHeader = () => {
    return (
        <div className="relative p-3 border-b hidden md:block">
            <div className="absolute left-2 top-2 hidden lg:block">
                {/* Toggle Sidebar Button Placeholder */}
            </div>
            <p className="font-semibold text-primary text-center">
                Stream Chat
            </p>
            <div className="absolute right-2 top-2">
                {/* Variant Toggle Button Placeholder */}
            </div>
        </div>
    );
};

export const ChatHeaderSkeleton = () => {
    return (
        <div className="relative p-3 border-b hidden md:block">
            <Skeleton className="absolute h-6 w-6 left-3 top-3" />
            <Skeleton className="w-28 h-6 mx-auto" />
        </div>
    );
};
