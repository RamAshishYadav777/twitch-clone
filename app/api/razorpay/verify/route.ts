import { NextResponse } from "next/server";
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: Request) {
    try {
        const {
            razorpay_payment_id,
            razorpay_order_id,
            razorpay_signature
        } = await req.json();

        const body = razorpay_order_id + "|" + razorpay_payment_id;

        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
            .update(body.toString())
            .digest("hex");

        const isAuthentic = expectedSignature === razorpay_signature;

        if (!isAuthentic) {
            return new NextResponse("Invalid Signature", { status: 400 });
        }

        // Use Service Role to bypass RLS for status update
        const supabaseAdmin = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        );

        const { error } = await supabaseAdmin
            .from("transactions")
            .update({
                status: "success",
                razorpay_payment_id
            })
            .eq("razorpay_order_id", razorpay_order_id);

        if (error) {
            console.error("[RAZORPAY_UPDATE_ERROR]", error);
            return new NextResponse("Database Error", { status: 500 });
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("[RAZORPAY_VERIFY_ERROR]", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
