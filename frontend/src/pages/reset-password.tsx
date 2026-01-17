import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormField, FormItem, FormLabel, FormMessage, FormControl } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

const usernameSchema = z.object({
    username: z.string().min(3),
});

const resetSchema = z.object({
    securityAnswer: z.string().min(1, "Answer is required"),
    newPassword: z.string().min(6, "Password must be at least 6 characters"),
});

export default function ResetPassword() {
    const [, setLocation] = useLocation();
    const { toast } = useToast();
    const [step, setStep] = useState<1 | 2>(1);
    const [username, setUsername] = useState("");
    const [securityQuestion, setSecurityQuestion] = useState("");

    const usernameForm = useForm<{ username: string }>({
        resolver: zodResolver(usernameSchema),
        defaultValues: { username: "" },
    });

    const resetForm = useForm<{ securityAnswer: string; newPassword: string }>({
        resolver: zodResolver(resetSchema),
        defaultValues: { securityAnswer: "", newPassword: "" },
    });

    const onUsernameSubmit = async (values: { username: string }) => {
        try {
            const res = await fetch(`/api/auth/security-question/${values.username}`);
            if (!res.ok) {
                if (res.status === 404) {
                    usernameForm.setError("username", { message: "User not found" });
                } else {
                    usernameForm.setError("root", { message: "Failed to fetch user details" });
                }
                return;
            }
            const data = await res.json();
            setUsername(values.username);
            setSecurityQuestion(data.question);
            setStep(2);
        } catch (error) {
            usernameForm.setError("root", { message: "Failed to connect to server" });
        }
    };

    const onResetSubmit = async (values: { securityAnswer: string; newPassword: string }) => {
        try {
            const res = await apiRequest("POST", "/api/auth/reset-password", {
                username,
                ...values,
            });

            if (res.ok) {
                toast({
                    title: "Password Reset Successful",
                    description: "You can now login with your new password.",
                });
                setLocation("/login");
            } else {
                const data = await res.json();
                resetForm.setError("root", { message: data.error || "Failed to reset password" });
            }
        } catch (error) {
            resetForm.setError("root", { message: "Failed to connect to server" });
        }
    };

    return (
        <div className="max-w-sm mx-auto p-6 space-y-4">
            <h1 className="text-xl font-semibold">Reset Password</h1>

            {step === 1 ? (
                <Form {...usernameForm}>
                    <form onSubmit={usernameForm.handleSubmit(onUsernameSubmit)} className="space-y-4">
                        <FormField
                            control={usernameForm.control}
                            name="username"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Enter your username</FormLabel>
                                    <FormControl>
                                        <Input {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        {usernameForm.formState.errors.root && (
                            <div className="text-sm text-red-500">
                                {usernameForm.formState.errors.root.message}
                            </div>
                        )}
                        <Button type="submit" className="w-full" disabled={usernameForm.formState.isSubmitting}>
                            Next
                        </Button>
                    </form>
                </Form>
            ) : (
                <Form {...resetForm}>
                    <form onSubmit={resetForm.handleSubmit(onResetSubmit)} className="space-y-4">
                        <div className="p-4 bg-muted rounded-md text-sm">
                            <span className="font-semibold block mb-1">Security Question:</span>
                            {securityQuestion}
                        </div>

                        <FormField
                            control={resetForm.control}
                            name="securityAnswer"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Security Answer</FormLabel>
                                    <FormControl>
                                        <Input {...field} placeholder="Your answer" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={resetForm.control}
                            name="newPassword"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>New Password</FormLabel>
                                    <FormControl>
                                        <Input type="password" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {resetForm.formState.errors.root && (
                            <div className="text-sm text-red-500">
                                {resetForm.formState.errors.root.message}
                            </div>
                        )}

                        <Button type="submit" className="w-full" disabled={resetForm.formState.isSubmitting}>
                            Reset Password
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            className="w-full"
                            onClick={() => setStep(1)}
                        >
                            Back
                        </Button>
                    </form>
                </Form>
            )}

            <div className="text-center">
                <Button variant="link" onClick={() => setLocation("/login")}>
                    Back to Login
                </Button>
            </div>
        </div>
    );
}
