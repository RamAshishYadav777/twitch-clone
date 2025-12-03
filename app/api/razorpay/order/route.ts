import { NextResponse } from "next/server";
import Razorpay from "razorpay";

import { createClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
    try {
        const key_id = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
        const key_secret = process.env.RAZORPAY_KEY_SECRET;

        if (!key_id || !key_secret) {
            console.error("[RAZORPAY_CONFIG_ERROR] Missing Key ID or Secret");
            return new NextResponse("Razorpay Configuration Error", { status: 500 });
        }

        const razorpay = new Razorpay({
            key_id,
            key_secret,
        });

        const { amount, streamerId } = await req.json();
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        if (!amount || !streamerId) {
            return new NextResponse("Missing required fields", { status: 400 });
        }

        const options = {
            amount: parseInt(amount) * 100, // amount in smallest currency unit (paise)
            currency: "INR",
            receipt: `receipt_${Date.now()}`,
        };

        const order = await razorpay.orders.create(options);

        // Create transaction record
        const { error } = await supabase.from("transactions").insert({
            user_id: user.id,
            streamer_id: streamerId,
            amount: parseInt(amount),
            razorpay_order_id: order.id,
            status: "pending",
        });

        if (error) {
            console.error("[RAZORPAY_DB_ERROR]", error);
            return new NextResponse("Database Error", { status: 500 });
        }

        return NextResponse.json(order);
    } catch (error) {
        console.error("[RAZORPAY_ORDER_ERROR]", error);
        if (error instanceof Error) {
            return new NextResponse(error.message, { status: 500 });
        }
        return new NextResponse("Internal Error", { status: 500 });
    }
}
