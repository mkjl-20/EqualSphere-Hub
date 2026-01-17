import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ThreadCard } from "@/components/thread-card";
import { CreateThreadModal } from "@/components/create-thread-modal";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Search, Filter, Sparkles } from "lucide-react";
import { type Thread, categories, type Category } from "@shared/schema";
import { categoryConfig } from "@/components/category-badge";
import { apiRequest, queryClient, getQueryFn } from "@/lib/queryClient";
import { getAnonymousId } from "@/lib/anonymous";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

import { useLanguage } from "@/lib/language";

export default function Home() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const { t } = useLanguage();

  const anonymousId = getAnonymousId();

  const { data: me } = useQuery({
    queryKey: ["/api/auth/me"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    retry: false
  });

  const handleShareClick = () => {
    if (!me) {
      toast({
        title: "Authentication Required",
        description: "Please login to share your story.",
      });
      setLocation("/login");
      return;
    }
    setIsCreateOpen(true);
  };

  const { data: threads = [], isLoading } = useQuery<Thread[]>({
    queryKey: ["/api/threads"],
  });



  const filteredThreads = threads.filter((thread) => {
    const matchesSearch = searchQuery === "" ||
      thread.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      thread.content.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = categoryFilter === "all" || thread.category === categoryFilter;

    return matchesSearch && matchesCategory && !thread.isPrivate;
  });


  return (
    <div className="max-w-3xl mx-auto py-6 px-4 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">


      {/* Engaging Hero Section */}
      <div className="space-y-2 text-center sm:text-left">
        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-gradient inline-block">
          {t.nav.community}
        </h1>
        <p className="text-muted-foreground text-sm sm:text-lg max-w-xl mx-auto sm:mx-0 leading-relaxed">
          A safe sanctuary to share your story, find support, and connect with others who understand.
        </p>
      </div>


      <div className="bg-background/80 backdrop-blur-md p-2 -mx-2 rounded-xl border border-muted/20">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input
              placeholder={t.home.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11 bg-muted/50 border-transparent focus:bg-background focus:border-primary/20 transition-all rounded-xl"
              data-testid="input-search"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full sm:w-48 h-11 rounded-xl bg-muted/50 border-transparent hover:bg-muted transition-colors" data-testid="select-filter">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder={t.home.allCategories} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t.home.allCategories}</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  <span className="flex items-center gap-2">
                    {categoryConfig[cat].icon}
                    {categoryConfig[cat].label}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-6 min-h-[50vh]">
        {isLoading ? (
          <div className="grid gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-3 p-6 border rounded-2xl bg-card/50">
                <Skeleton className="h-6 w-32 rounded-full" />
                <Skeleton className="h-4 w-48 rounded" />
                <Skeleton className="h-20 w-full rounded-xl" />
              </div>
            ))}
          </div>
        ) : filteredThreads.length === 0 ? (
          <div className="text-center py-20 space-y-6">
            <div className="h-24 w-24 rounded-full bg-primary/5 flex items-center justify-center mx-auto animate-float">
              <Sparkles className="h-10 w-10 text-primary" />
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-xl">No threads yet</h3>
              <p className="text-muted-foreground max-w-sm mx-auto">
                {searchQuery || categoryFilter !== "all"
                  ? "No threads match your search. Try adjusting your filters."
                  : "Be the first to share your experience and create a supportive space for others."}
              </p>
            </div>
            {!searchQuery && categoryFilter === "all" && (
              <Button
                onClick={handleShareClick}
                data-testid="button-first-post"
                variant="outline"
                className="mt-4 rounded-full"
              >
                {t.home.shareStory}
              </Button>
            )}
          </div>
        ) : (
          <div className="grid gap-6">
            {filteredThreads.map((thread, index) => (
              <div
                key={thread.id}
                className="animate-in fade-in slide-in-from-bottom-4 duration-500 fill-mode-backwards"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <ThreadCard thread={thread} />
              </div>
            ))}
          </div>
        )}
      </div>

      <CreateThreadModal
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
      />
    </div>
  );
}
