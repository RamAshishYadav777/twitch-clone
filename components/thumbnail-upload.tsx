"use client";

import { useState, useRef, ElementRef } from "react";
import { Upload, X, ImageIcon } from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";
import { useRouter } from "next/navigation";

import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ThumbnailUploadProps {
    initialUrl: string | null;
    streamId: string;
};

export const ThumbnailUpload = ({
    initialUrl,
    streamId,
}: ThumbnailUploadProps) => {
    const router = useRouter();
    const supabase = createClient();
    const [isUploading, setIsUploading] = useState(false);
    const [thumbnailUrl, setThumbnailUrl] = useState(initialUrl);
    const inputRef = useRef<ElementRef<"input">>(null);

    const onUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);

        try {
            const fileExt = file.name.split(".").pop();
            const fileName = `${streamId}-${Math.random()}.${fileExt}`;
            const filePath = `${fileName}`;

            const { error: uploadError } = await supabase.storage
                .from("thumbnails")
                .upload(filePath, file);

            if (uploadError) {
                throw new Error("Upload failed");
            }

            const { data: urlData } = supabase.storage
                .from("thumbnails")
                .getPublicUrl(filePath);

            const { error: dbError } = await supabase
                .from("streams")
                .update({ thumbnail_url: urlData.publicUrl })
                .eq("id", streamId);

            if (dbError) {
                throw new Error("Database update failed");
            }

            setThumbnailUrl(urlData.publicUrl);
            toast.success("Thumbnail updated");
            router.refresh();
        } catch (error) {
            toast.error("Something went wrong");
            console.error(error);
        } finally {
            setIsUploading(false);
        }
    };

    const onRemove = async () => {
        setIsUploading(true);
        try {
            const { error } = await supabase
                .from("streams")
                .update({ thumbnail_url: null })
                .eq("id", streamId);

            if (error) throw new Error("Failed to remove");

            setThumbnailUrl(null);
            toast.success("Thumbnail removed");
            router.refresh();
        } catch (error) {
            toast.error("Something went wrong");
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Thumbnail</h2>
            </div>
            <div className="rounded-xl border outline-dashed outline-muted p-4 flex flex-col items-center justify-center gap-4 h-64 bg-slate-900/50 relative group">
                {thumbnailUrl ? (
                    <>
                        <div className="relative w-full h-full aspect-video rounded-md overflow-hidden">
                            <Image
                                src={thumbnailUrl}
                                alt="Thumbnail"
                                fill
                                className="object-contain"
                                unoptimized
                            />
                        </div>
                        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition">
                            <Button
                                onClick={onRemove}
                                variant="destructive"
                                size="icon"
                                disabled={isUploading}
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                    </>
                ) : (
                    <div className="flex flex-col items-center gap-2 cursor-pointer" onClick={() => inputRef.current?.click()}>
                        <div className="p-4 bg-slate-800 rounded-full">
                            <Upload className="h-6 w-6 text-muted-foreground" />
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Click to upload thumbnail
                        </p>
                    </div>
                )}
                <Input
                    ref={inputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={onUpload}
                    disabled={isUploading}
                />
            </div>
        </div>
    );
};
