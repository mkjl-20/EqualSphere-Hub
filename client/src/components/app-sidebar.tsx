import { useLocation, Link } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { AnonymousBadge } from "./anonymous-badge";
import { 
  Home, 
  BookOpen, 
  MessageCircle, 
  FileText,
  Shield,
  Heart
} from "lucide-react";

const menuItems = [
  {
    title: "Community Feed",
    url: "/",
    icon: Home,
  },
  {
    title: "My Threads",
    url: "/my-threads",
    icon: FileText,
  },
  {
    title: "Resources",
    url: "/resources",
    icon: BookOpen,
  },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarHeader className="p-4 border-b">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center">
            <Shield className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h2 className="font-semibold text-lg">Equalsphere</h2>
            <p className="text-xs text-muted-foreground">Safe Space Hub</p>
          </div>
        </div>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={location === item.url}
                  >
                    <Link href={item.url} data-testid={`nav-${item.url.replace("/", "") || "home"}`}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>AI Support</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  asChild
                  className="bg-primary/10 text-primary"
                >
                  <button 
                    onClick={() => {
                      const event = new CustomEvent("toggle-ai-chat");
                      window.dispatchEvent(event);
                    }}
                    data-testid="nav-ai-chat"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Talk to AI Companion</span>
                  </button>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t space-y-4">
        <AnonymousBadge />
        <div className="text-xs text-muted-foreground space-y-1">
          <p className="flex items-center gap-1">
            <Heart className="h-3 w-3" />
            Your safety matters
          </p>
          <p>All data is encrypted and anonymous</p>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
