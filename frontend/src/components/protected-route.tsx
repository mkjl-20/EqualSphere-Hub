import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Route, useLocation } from "wouter";
import { Loader2 } from "lucide-react";

import { getQueryFn } from "@/lib/queryClient";

export function ProtectedRoute({
    path,
    component: Component,
}: {
    path: string;
    component: React.ComponentType<any>;
}) {
    const { data: user, isLoading } = useQuery({
        queryKey: ["/api/auth/me"],
        queryFn: getQueryFn({ on401: "returnNull" }),
        retry: false,
        staleTime: Infinity,
    });

    if (isLoading) {
        return (
            <Route path={path}>
                <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            </Route>
        );
    }

    if (!user) {
        return (
            <Route path={path}>
                <RedirectToLogin />
            </Route>
        );
    }

    return <Route path={path} component={Component} />;
}

function RedirectToLogin() {
    const [, setLocation] = useLocation();

    // Use useEffect to avoid side effects during render
    useEffect(() => {
        setLocation("/login");
    }, [setLocation]);

    return null;
}
