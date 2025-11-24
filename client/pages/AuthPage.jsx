'use client';
import { useState } from "react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Tabs, TabsContent } from "../components/ui/tabs";
import { useAuth } from "../contexts/AuthContext.jsx";
import { Controller } from "react-hook-form";
import Link from "next/link";

export default function AuthPage() {
    const { loginMutation, authForm } = useAuth();
    const [error, setError] = useState("");

    const handleLogin = async (data) => {
        setError("");
        loginMutation.mutate(
            { username: data.username, password: data.password },
            {
                onError: (err) => {
                    setError(
                        err.response?.data?.message ||
                        err.response?.data?.error ||
                        "Invalid username or password"
                    );
                },
            }
        );
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-100 flex items-center justify-center">
            <div className="container mx-auto px-6 py-12">
                <div className="flex flex-col items-center justify-center">
                    <h1 className="text-3xl font-bold text-primary mb-8">Risva Cart</h1>

                    <Card className="w-full max-w-md">
                        <CardHeader className="text-center">
                            <CardTitle className="text-2xl">Welcome</CardTitle>
                            <CardDescription>Log in to your account</CardDescription>
                        </CardHeader>

                        <CardContent>
                            <Tabs defaultValue="login" className="w-full">
                                <TabsContent value="login" className="space-y-4">
                                    <form onSubmit={authForm.handleSubmit(handleLogin)} className="space-y-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="login-username">Username</Label>
                                            <Controller
                                                name="username"
                                                control={authForm.control}
                                                defaultValue=""
                                                render={({ field }) => (
                                                    <Input id="login-username" type="text" {...field} required />
                                                )}
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="login-password">Password</Label>
                                            <Controller
                                                name="password"
                                                control={authForm.control}
                                                defaultValue=""
                                                render={({ field }) => (
                                                    <Input id="login-password" type="password" {...field} required />
                                                )}
                                            />
                                        </div>

                                        {error && (
                                            <p className="text-sm text-red-600 text-center">
                                                {error}
                                            </p>
                                        )}

                                        <Button type="submit" className="w-full" disabled={loginMutation.isPending}>
                                            {loginMutation.isPending ? "Logging In..." : "Log In"}
                                        </Button>
                                    </form>
                                    <div className="mt-6 text-center text-sm">
                                        <span className="text-muted-foreground">Don't have an account? </span>
                                        <Link href="/register" className="text-primary hover:underline font-medium">
                                            Sign up
                                        </Link>
                                    </div>
                                </TabsContent>
                            </Tabs>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
