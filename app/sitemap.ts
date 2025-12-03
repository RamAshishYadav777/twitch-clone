import { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const supabase = await createClient();

    const { data: users } = await supabase.from("profiles").select("username");

    const userEntries: MetadataRoute.Sitemap = (users || []).map((user) => ({
        url: `${process.env.NEXT_PUBLIC_APP_URL}/${user.username}`,
        lastModified: new Date(),
        changeFrequency: "daily",
        priority: 0.7,
    }));

    return [
        {
            url: `${process.env.NEXT_PUBLIC_APP_URL}`,
            lastModified: new Date(),
            changeFrequency: "daily",
            priority: 1,
        },
        ...userEntries,
    ];
}
