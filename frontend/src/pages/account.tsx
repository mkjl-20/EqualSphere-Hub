import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { User, Shield, Lock, FileText, KeyRound, ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function AccountPage() {
    const [, setLocation] = useLocation();
    const { data: me, isLoading } = useQuery<{ id: string; username: string }>({
        queryKey: ["/api/auth/me"],
        retry: false,
    });

    if (isLoading) {
        return (
            <div className="container mx-auto py-10 px-4 max-w-2xl space-y-6">
                <Skeleton className="h-12 w-48" />
                <Card>
                    <CardHeader>
                        <Skeleton className="h-6 w-32 mb-2" />
                        <Skeleton className="h-4 w-64" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (!me) {
        setLocation("/login");
        return null;
    }

    return (
        <div className="container mx-auto py-10 px-4 max-w-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center gap-4 mb-8">
                <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20">
                    <User className="h-8 w-8 text-primary" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Account Profile</h1>
                    <p className="text-muted-foreground italic">Manage your secure presence on Equalsphere</p>
                </div>
            </div>

            <div className="grid gap-6">
                {/* Profile Card */}
                <Card className="overflow-hidden border-primary/10 shadow-lg">
                    <CardHeader className="bg-primary/5 border-b border-primary/10 pb-4">
                        <div className="flex justify-between items-center">
                            <div>
                                <CardTitle className="text-xl">User Identity</CardTitle>
                                <CardDescription>Your unique access credentials</CardDescription>
                            </div>
                            <Badge variant="outline" className="bg-background/50 backdrop-blur-sm border-primary/20 text-primary px-3 py-1">
                                Verified Account
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-6 space-y-4">
                        <div className="flex justify-between items-center p-3 rounded-lg bg-muted/30">
                            <span className="text-sm font-medium text-muted-foreground">Username</span>
                            <span className="text-lg font-semibold">{me.username}</span>
                        </div>
                    </CardContent>
                </Card>

                {/* Anonymity Section */}
                <Card className="border-emerald-500/20 shadow-lg bg-emerald-50/10 dark:bg-emerald-500/5">
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Shield className="h-5 w-5 text-emerald-500" />
                            <CardTitle className="text-lg text-emerald-700 dark:text-emerald-400">Guaranteed Anonymity</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <p className="text-sm leading-relaxed">
                            Your safety is our priority. Although you are logged in as <span className="font-semibold">{me.username}</span>,
                            Equalsphere Hub uses high-level abstraction to protect your identity:
                        </p>
                        <ul className="space-y-2">
                            <li className="flex items-start gap-2 text-sm">
                                <div className="h-5 w-5 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0 mt-0.5">
                                    <Lock className="h-3 w-3 text-emerald-600" />
                                </div>
                                <span>Public activities like posting threads or replies show you as **"Anonymous #XXXX"**.</span>
                            </li>
                            <li className="flex items-start gap-2 text-sm">
                                <div className="h-5 w-5 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0 mt-0.5">
                                    <Lock className="h-3 w-3 text-emerald-600" />
                                </div>
                                <span>Your private conversations with the AI Companion are encrypted and never reveal your username to the model.</span>
                            </li>
                            <li className="flex items-start gap-2 text-sm">
                                <div className="h-5 w-5 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0 mt-0.5">
                                    <Lock className="h-3 w-3 text-emerald-600" />
                                </div>
                                <span>Only you can see your own threads in the "My Threads" tab.</span>
                            </li>
                        </ul>
                    </CardContent>
                </Card>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <Button
                        variant="outline"
                        className="h-auto py-4 justify-between group border-primary/20 hover:border-primary/50"
                        onClick={() => setLocation("/my-threads")}
                    >
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                                <FileText className="h-4 w-4 text-primary" />
                            </div>
                            <span className="font-medium text-left">View My Threads</span>
                        </div>
                        <ArrowRight className="h-4 w-4 opacity-50 group-hover:opacity-100 transition-all group-hover:translate-x-1" />
                    </Button>

                    <Button
                        variant="outline"
                        className="h-auto py-4 justify-between group border-orange-500/20 hover:border-orange-500/50"
                        onClick={() => setLocation("/reset-password")}
                    >
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-orange-500/10 group-hover:bg-orange-500/20 transition-colors">
                                <KeyRound className="h-4 w-4 text-orange-600" />
                            </div>
                            <span className="font-medium text-left">Update Password</span>
                        </div>
                        <ArrowRight className="h-4 w-4 opacity-50 group-hover:opacity-100 transition-all group-hover:translate-x-1" />
                    </Button>
                </div>
            </div>
        </div>
    );
}
