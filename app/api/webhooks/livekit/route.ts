import { headers } from "next/headers";
import { WebhookReceiver } from "livekit-server-sdk";
import { createClient } from "@supabase/supabase-js";

const receiver = new WebhookReceiver(
    process.env.LIVEKIT_API_KEY!,
    process.env.LIVEKIT_API_SECRET!
);

export async function POST(req: Request) {
    try {
        const body = await req.text();
        const headerPayload = await headers();
        const authorization = headerPayload.get("Authorization");

        console.log("[WEBHOOK_HIT] Body:", body);
        console.log("[WEBHOOK_HIT] Auth:", authorization);

        if (!authorization) {
            return new Response("No authorization header", { status: 400 });
        }

        // Verify keys are present
        if (!process.env.LIVEKIT_API_KEY || !process.env.LIVEKIT_API_SECRET) {
            console.error("[WEBHOOK_ERROR] Missing Livekit env vars");
            return new Response("Server Configuration Error", { status: 500 });
        }

        if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
            console.error("[WEBHOOK_ERROR] Missing SUPABASE_SERVICE_ROLE_KEY");
            return new Response("Server Configuration Error", { status: 500 });
        }

        const event = await receiver.receive(body, authorization);
        console.log("[WEBHOOK_EVENT]", event.event);

        // Use Service Role Key to bypass RLS
        const supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY,
            {
                auth: {
                    autoRefreshToken: false,
                    persistSession: false
                }
            }
        );

        if (event.event === "ingress_started") {
            const { error } = await supabase.from("streams").update({
                is_live: true,
            }).eq("ingress_id", event.ingressInfo?.ingressId);

            if (error) console.error("[DB_ERROR]", error);
        }

        if (event.event === "ingress_ended") {
            const { error } = await supabase.from("streams").update({
                is_live: false,
            }).eq("ingress_id", event.ingressInfo?.ingressId);

            if (error) console.error("[DB_ERROR]", error);
        }

        return new Response("OK", { status: 200 });
    } catch (error) {
        console.error("[WEBHOOK_ERROR]", error);
        return new Response("Error", { status: 500 });
    }
}
