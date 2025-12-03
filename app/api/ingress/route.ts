import { createClient } from "@/lib/supabase/server";
import { ingressClient } from "@/lib/livekit";
import { IngressInput, IngressVideoEncodingPreset, IngressAudioEncodingPreset, TrackSource } from "livekit-server-sdk";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const { ingressType } = await req.json();

        const options = {
            name: user.id,
            roomName: user.id,
            participantName: user.user_metadata.username,
            participantIdentity: user.id,
        };

        // Create Ingress
        // Input: RTMP_INPUT
        const ingress = await ingressClient.createIngress(
            IngressInput.RTMP_INPUT,
            {
                name: user.id,
                roomName: user.id,
                participantName: user.user_metadata.username,
                participantIdentity: user.id,
                video: {
                    source: TrackSource.CAMERA,
                    encodingOptions: {
                        case: 'preset',
                        value: IngressVideoEncodingPreset.H264_1080P_30FPS_3_LAYERS,
                    }
                },
                audio: {
                    source: TrackSource.MICROPHONE,
                    encodingOptions: {
                        case: 'preset',
                        value: IngressAudioEncodingPreset.OPUS_STEREO_96KBPS,
                    }
                },
            } as any
        );

        if (!ingress || !ingress.url || !ingress.streamKey) {
            return new NextResponse("Failed to create ingress", { status: 500 });
        }

        // Update database
        await supabase.from("streams").upsert({
            user_id: user.id,
            ingress_id: ingress.ingressId,
            server_url: ingress.url,
            stream_key: ingress.streamKey,
            name: `${user.user_metadata.username}'s Stream`,
        }, { onConflict: 'user_id' });

        return NextResponse.json(ingress);
    } catch (error) {
        console.error("[INGRESS_ERROR]", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
