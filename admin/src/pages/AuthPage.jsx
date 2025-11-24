import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "../components/card";
import { Button } from "../components/button";
import { Input } from "../components/input";
import { Label } from "../components/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/tabs";
import { useAuth } from "../context/AuthContext.jsx";


export default function AuthPage() {
    const { loginMutation, authForm } = useAuth();

    const handleLogin = () => {
        loginMutation.mutate({
            username: authForm.watch("username"),
            password: authForm.watch("password"),
        });
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-100 flex items-center justify-center">
            <div className="container mx-auto px-6 py-12">
                <div className="flex flex-col items-center justify-center">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center">

                    </div>
                    <div className="flex items-center justify-center mb-8">

                        <h1 className="text-3xl text-gray-900 ml-4"></h1>
                    </div>

                    <Card className="w-full max-w-md">
                        <CardHeader className="text-center">
                            <CardTitle className="text-2xl">Welcome</CardTitle>
                            <CardDescription>Log in to your account</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Tabs defaultValue="login" className="w-full">
                                <TabsContent value="login" className="space-y-4">
                                    <form
                                        onSubmit={authForm.handleSubmit(handleLogin)}
                                        className="space-y-4"
                                    >
                                        <div className="space-y-2">
                                            <Label htmlFor="login-username">Username</Label>
                                            <Input
                                                id="login-username"
                                                type="text"
                                                value={authForm.watch("username")}
                                                onChange={(e) =>
                                                    authForm.setValue("username", e.target.value)
                                                }
                                                required
                                                data-testid="input-login-username"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="login-password">Password</Label>
                                            <Input
                                                id="login-password"
                                                type="password"
                                                value={authForm.watch("password")}
                                                onChange={(e) =>
                                                    authForm.setValue("password", e.target.value)
                                                }
                                                required
                                                data-testid="input-login-password"
                                            />
                                        </div>
                                        <Button
                                            type="submit"
                                            className="w-full"
                                            disabled={loginMutation.isPending}
                                            data-testid="button-login"
                                        >
                                            {loginMutation.isPending ? "Loging In..." : "Log In"}
                                        </Button>
                                    </form>
                                </TabsContent>
                            </Tabs>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}