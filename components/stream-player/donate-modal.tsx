"use client";

import { useState, ElementRef, useRef, useEffect } from "react";
import { toast } from "sonner";
import Script from "next/script";
import { CreditCard } from "lucide-react";
import { User } from "@supabase/supabase-js";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { createClient } from "@/lib/supabase/client";
import { useLoginModal } from "@/store/use-login-modal";

interface DonateModalProps {
    streamerId: string;
    streamerName: string;
};

export const DonateModal = ({
    streamerId,
    streamerName,
}: DonateModalProps) => {
    const closeRef = useRef<ElementRef<"button">>(null);
    const [amount, setAmount] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [open, setOpen] = useState(false);
    const [user, setUser] = useState<User | null>(null);

    const loginModal = useLoginModal();
    const supabase = createClient();

    useEffect(() => {
        const checkUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            setUser(user);
        };
        checkUser();
    }, []);

    const onDonate = async () => {
        try {
            setIsLoading(true);

            const key = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;

            if (!key) {
                toast.error("Missing Razorpay API Key");
                console.error("NEXT_PUBLIC_RAZORPAY_KEY_ID is missing");
                return;
            }

            const response = await fetch("/api/razorpay/order", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    amount,
                    streamerId,
                }),
            });

            if (!response.ok) {
                throw new Error("Failed to create order");
            }

            const order = await response.json();

            const options = {
                key: key,
                amount: order.amount,
                currency: order.currency,
                name: "Twitch Clone",
                description: `Donation to ${streamerName}`,
                order_id: order.id,
                handler: async function (response: any) {
                    try {
                        const verifyRes = await fetch("/api/razorpay/verify", {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json",
                            },
                            body: JSON.stringify({
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_signature: response.razorpay_signature,
                            }),
                        });

                        if (!verifyRes.ok) {
                            throw new Error("Payment verification failed");
                        }

                        toast.success("Donation successful!");
                        setOpen(false);
                        setAmount("");
                    } catch (error) {
                        toast.error("Payment verification failed");
                    }
                },
                prefill: {
                    name: user?.email || "Viewer",
                    email: user?.email || "viewer@example.com",
                },
                theme: {
                    color: "#3399cc",
                },
            };

            const rzp1 = new (window as any).Razorpay(options);
            rzp1.open();

        } catch (error) {
            toast.error("Something went wrong");
        } finally {
            setIsLoading(false);
        }
    };

    const handleOpen = () => {
        if (!user) {
            loginModal.onOpen();
        } else {
            setOpen(true);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <Button
                variant="default"
                size="sm"
                className="w-full lg:w-auto"
                onClick={handleOpen}
            >
                <CreditCard className="h-4 w-4 mr-2" />
                Donate
            </Button>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Donate to {streamerName}</DialogTitle>
                </DialogHeader>
                <Script
                    id="razorpay-checkout-js"
                    src="https://checkout.razorpay.com/v1/checkout.js"
                />
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Amount (INR)</Label>
                        <Input
                            disabled={isLoading}
                            placeholder="Enter amount"
                            type="number"
                            min="1"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                        />
                    </div>
                    <div className="flex justify-between">
                        <DialogClose ref={closeRef} asChild>
                            <Button type="button" variant="ghost">
                                Cancel
                            </Button>
                        </DialogClose>
                        <Button
                            disabled={isLoading || !amount || parseInt(amount) <= 0}
                            onClick={onDonate}
                            variant="default"
                        >
                            Pay Now
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog >
    );
};
