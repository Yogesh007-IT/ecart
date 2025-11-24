"use client";

import { Controller } from "react-hook-form";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";

export default function Register() {
    const router = useRouter();
    const { user, authForm, registerMutation } = useAuth();

    const handleRegister = (data) => {
        if (data.password !== data.confirmPassword) {
            toast.error("Passwords don't match");
            return;
        }

        const payload = {
            username: data.username,
            email: data.email,
            password: data.password,
            firstName: data.firstName,
            lastName: data.lastName,
            roleId: 2,
            status: "active",
            createdBy: user?.id || 0,
        };

        console.log("🔹 Register payload:", payload);

        registerMutation.mutate(payload, {
            onSuccess: () => {
                toast.success("Account created successfully!");
                router.push("/login");
            },
            onError: (err) => {
                toast.error(err.response?.data?.message || "Registration failed");
            },
        });
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-muted p-4">
            <div className="w-full max-w-md">
                <Link
                    href="/"
                    className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
                >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to home
                </Link>

                <div className="bg-card rounded-xl border border-border p-8 shadow-[var(--shadow-card)]">
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold bg-primary to-accent bg-clip-text text-transparent">
                            Create Account
                        </h1>
                        <p className="text-muted-foreground mt-2">
                            Join us today and start shopping
                        </p>
                    </div>

                    <form onSubmit={authForm.handleSubmit(handleRegister)} className="space-y-6">
                        <div className="space-y-2">
                            <Label>Username</Label>
                            <Controller
                                name="username"
                                control={authForm.control}
                                render={({ field }) => (
                                    <Input {...field} placeholder="Username" required />
                                )}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>First Name</Label>
                            <Controller
                                name="firstName"
                                control={authForm.control}
                                render={({ field }) => (
                                    <Input {...field} placeholder="First Name" required />
                                )}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Last Name</Label>
                            <Controller
                                name="lastName"
                                control={authForm.control}
                                render={({ field }) => (
                                    <Input {...field} placeholder="Last Name" required />
                                )}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Email</Label>
                            <Controller
                                name="email"
                                control={authForm.control}
                                render={({ field }) => (
                                    <Input {...field} type="email" placeholder="your@email.com" required />
                                )}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Password</Label>
                            <Controller
                                name="password"
                                control={authForm.control}
                                render={({ field }) => (
                                    <Input {...field} type="password" placeholder="••••••••" required />
                                )}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Confirm Password</Label>
                            <Controller
                                name="confirmPassword"
                                control={authForm.control}
                                render={({ field }) => (
                                    <Input {...field} type="password" placeholder="••••••••" required />
                                )}
                            />
                        </div>

                        <Button
                            type="submit"
                            className="w-full  from-primary to-secondary hover:opacity-90"
                            disabled={registerMutation.isPending}
                        >
                            {registerMutation.isPending ? "Creating Account..." : "Create Account"}
                        </Button>
                    </form>

                    <div className="mt-6 text-center text-sm">
            <span className="text-muted-foreground">
              Already have an account?{" "}
            </span>
                        <Link href="/login" className="text-primary hover:underline font-medium">
                            Sign in
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
