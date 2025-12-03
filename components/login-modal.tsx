"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useLoginModal } from "@/store/use-login-modal";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const LoginModal = () => {
    const router = useRouter();
    const loginModal = useLoginModal();
    const [isLoading, setIsLoading] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const supabase = createClient();

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const { error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) {
                toast.error("Invalid credentials");
                return;
            }

            toast.success("Logged in successfully");
            loginModal.onClose();
            router.refresh();
        } catch (error) {
            toast.error("Something went wrong");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={loginModal.isOpen} onOpenChange={loginModal.onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Login to continue</DialogTitle>
                </DialogHeader>
                <form onSubmit={onSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label>Email</Label>
                        <Input
                            disabled={isLoading}
                            placeholder="Email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Password</Label>
                        <Input
                            disabled={isLoading}
                            placeholder="Password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                    <div className="flex justify-between">
                        <Button variant="ghost" onClick={loginModal.onClose} type="button">
                            Cancel
                        </Button>
                        <Button disabled={isLoading} type="submit" variant="default">
                            Login
                        </Button>
                    </div>
                </form>
                <div className="text-sm text-muted-foreground text-center mt-4">
                    Don&apos;t have an account?{" "}
                    <Button variant="link" className="p-0 text-primary" onClick={() => {
                        loginModal.onClose();
                        router.push("/signup");
                    }}>
                        Sign up
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
};
