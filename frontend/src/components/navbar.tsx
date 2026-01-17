import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
    Home,
    BookOpen,
    MessageCircle,
    FileText,
    Globe,
    User,
    LogOut,
    Settings,
    Menu,
    Plus
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ThemeToggle } from "@/components/theme-toggle";
import { apiRequest, queryClient, getQueryFn } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { NotificationsDropdown } from "./notifications-dropdown";
import { CreateThreadModal } from "./create-thread-modal";
import { Logo } from "./logo";

import { useLanguage } from "@/lib/language";
import { useState } from "react";

export function Navbar() {
    const [location, setLocation] = useLocation();
    const { toast } = useToast();
    const { t, setLanguage, language } = useLanguage();
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const { data: me } = useQuery<{ id: number; username: string }>({
        queryKey: ["/api/auth/me"],
        queryFn: getQueryFn({ on401: "returnNull" }),
    });

    const handleLogout = async () => {
        try {
            await apiRequest("POST", "/api/auth/logout");
            await queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
            setLocation("/login");
        } catch (error) {
            toast({
                title: "Logout failed",
                variant: "destructive"
            });
        }
    };

    const navItems = [
        { title: t.nav.community, url: "/", icon: Home },
        { title: t.nav.resources, url: "/resources", icon: BookOpen },
        ...(me ? [
            { title: t.nav.myThreads, url: "/my-threads", icon: FileText },
        ] : []),
    ];

    return (
        <>
            <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-2">
                    {/* Left: Mobile Menu + Logo */}
                    <div className="flex items-center gap-2">
                        {/* Mobile Menu */}
                        <div className="md:hidden">
                            <Sheet>
                                <SheetTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-9 w-9">
                                        <Menu className="h-5 w-5" />
                                        <span className="sr-only">Toggle menu</span>
                                    </Button>
                                </SheetTrigger>
                                <SheetContent side="left" className="w-[80%] sm:w-[350px]">
                                    <SheetHeader>
                                        <SheetTitle className="text-left flex items-center gap-2">
                                            <Logo size={32} />
                                            Equalsphere
                                        </SheetTitle>
                                    </SheetHeader>
                                    <div className="flex flex-col gap-4 mt-8">
                                        <nav className="flex flex-col gap-2">
                                            {navItems.map((item) => {
                                                const isActive = location === item.url;
                                                return (
                                                    <Link key={item.url} href={item.url}>
                                                        <Button
                                                            variant={isActive ? "secondary" : "ghost"}
                                                            className="w-full justify-start gap-3"
                                                            onClick={() => {
                                                                // Close sheet logic is handled by Radix default behavior safely
                                                            }}
                                                        >
                                                            <item.icon className="h-4 w-4" />
                                                            <span>{item.title}</span>
                                                        </Button>
                                                    </Link>
                                                );
                                            })}
                                        </nav>
                                    </div>
                                </SheetContent>
                            </Sheet>
                        </div>

                        {/* Logo */}
                        <Link href="/">
                            <div className="flex items-center gap-2 cursor-pointer transition-opacity hover:opacity-80">
                                <div className="h-12 w-12 flex items-center justify-center">
                                    <Logo size={48} />
                                </div>
                                <div className="hidden md:block">
                                    <h2 className="font-semibold text-lg leading-tight">Equalsphere</h2>
                                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Safe Space</p>
                                </div>
                            </div>
                        </Link>
                    </div>

                    {/* Main Navigation - Desktop */}
                    <nav className="hidden md:flex items-center gap-1 mx-4 bg-muted/50 p-1 rounded-full border">
                        {navItems.map((item) => {
                            const isActive = location === item.url;
                            return (
                                <Link key={item.url} href={item.url}>
                                    <Button
                                        variant={isActive ? "secondary" : "ghost"}
                                        size="sm"
                                        className={`gap-2 rounded-full px-4 ${isActive ? 'bg-background shadow-sm' : 'text-muted-foreground'}`}
                                    >
                                        <item.icon className="h-4 w-4" />
                                        <span>{item.title}</span>
                                    </Button>
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Right Actions */}
                    <div className="flex items-center gap-1 justify-end">
                        {/* AI Companion - Desktop */}
                        <Button
                            variant="outline"
                            size="sm"
                            className="gap-2 hidden lg:flex bg-primary/5 hover:bg-primary/10 border-primary/20 text-primary rounded-full transition-all"
                            onClick={() => {
                                if (me) {
                                    window.dispatchEvent(new CustomEvent("toggle-ai-chat"));
                                } else {
                                    setLocation("/login");
                                }
                            }}
                        >
                            <MessageCircle className="h-4 w-4" />
                            {t.nav.aiCompanion}
                        </Button>

                        {/* AI Companion - Mobile/Tablet */}
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9 flex lg:hidden text-primary"
                            onClick={() => {
                                if (me) {
                                    window.dispatchEvent(new CustomEvent("toggle-ai-chat"));
                                } else {
                                    setLocation("/login");
                                }
                            }}
                        >
                            <MessageCircle className="h-5 w-5" />
                            <span className="sr-only">{t.nav.aiCompanion}</span>
                        </Button>

                        {/* Language Selector */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-9 w-9">
                                    <Globe className="h-4 w-4" />
                                    <span className="sr-only">Toggle language</span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => setLanguage("en")} className={language === 'en' ? 'bg-accent' : ''}>English</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setLanguage("es")} className={language === 'es' ? 'bg-accent' : ''}>Español</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setLanguage("fr")} className={language === 'fr' ? 'bg-accent' : ''}>Français</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setLanguage("tl")} className={language === 'tl' ? 'bg-accent' : ''}>Tagalog</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setLanguage("ja")} className={language === 'ja' ? 'bg-accent' : ''}>日本語 (Japanese)</DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>

                        {/* Theme Toggle */}
                        <ThemeToggle />

                        {/* Notifications */}
                        {me && <NotificationsDropdown />}

                        {/* Account Menu */}
                        {me ? (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full ml-1">
                                        <Avatar className="h-8 w-8 border">
                                            <AvatarFallback className="bg-primary/10 text-primary font-medium">
                                                {me.username.substring(0, 2).toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-56">
                                    <DropdownMenuLabel className="font-normal">
                                        <div className="flex flex-col space-y-1">
                                            <p className="text-sm font-medium leading-none">{me.username}</p>
                                            <p className="text-xs leading-none text-muted-foreground">
                                                User Account
                                            </p>
                                        </div>
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => setLocation("/account")}>
                                        <User className="mr-2 h-4 w-4" />
                                        <span>{t.nav.account}</span>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => setLocation("/my-threads")}>
                                        <FileText className="mr-2 h-4 w-4" />
                                        <span>{t.nav.myThreads}</span>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => setLocation("/reset-password")}>
                                        <Settings className="mr-2 h-4 w-4" />
                                        <span>Security & Privacy</span>
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={handleLogout} className="text-red-600 focus:text-red-600">
                                        <LogOut className="mr-2 h-4 w-4" />
                                        <span>{t.nav.logout}</span>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        ) : (
                            <div className="flex items-center gap-2 ml-2">
                                <Link href="/login">
                                    <Button size="sm">{t.nav.login}</Button>
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            <CreateThreadModal
                open={isCreateOpen}
                onOpenChange={setIsCreateOpen}
            />

            {/* Floating Post Button - Only on Community and My Threads */}
            {(location === "/" || location === "/my-threads") && !isCreateOpen && (
                <div className="fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-[60] flex flex-col items-end gap-2 group">
                    <div className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium shadow-xl opacity-0 group-hover:opacity-100 transition-opacity translate-x-4 group-hover:translate-x-0 hidden sm:block">
                        {t.home.shareStory}
                    </div>
                    <Button
                        size="icon"
                        className="h-14 w-14 sm:h-16 sm:w-16 rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all bg-primary border-4 border-background"
                        onClick={() => {
                            if (me) {
                                setIsCreateOpen(true);
                            } else {
                                toast({
                                    title: "Authentication Required",
                                    description: "Please login to share your story.",
                                });
                                setLocation("/login");
                            }
                        }}
                    >
                        <Plus className="h-6 w-6 sm:h-8 sm:w-8" />
                    </Button>
                </div>
            )}
        </>
    );
}
