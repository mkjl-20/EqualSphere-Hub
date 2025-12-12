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
import { apiRequest, queryClient } from "@/lib/queryClient";
import { getAnonymousId } from "@/lib/anonymous";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const { toast } = useToast();
  
  const anonymousId = getAnonymousId();

  const { data: threads = [], isLoading } = useQuery<Thread[]>({
    queryKey: ["/api/threads"],
  });

  const { data: supportedThreads = [] } = useQuery<string[]>({
    queryKey: ["/api/supports", anonymousId],
  });

  const supportMutation = useMutation({
    mutationFn: async (threadId: string) => {
      await apiRequest("POST", "/api/supports", {
        threadId,
        anonymousId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/threads"] });
      queryClient.invalidateQueries({ queryKey: ["/api/supports", anonymousId] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to support this thread.",
        variant: "destructive",
      });
    },
  });

  const filteredThreads = threads.filter((thread) => {
    const matchesSearch = searchQuery === "" || 
      thread.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      thread.content.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = categoryFilter === "all" || thread.category === categoryFilter;
    
    return matchesSearch && matchesCategory && !thread.isPrivate;
  });

  return (
    <div className="max-w-3xl mx-auto py-6 px-4 space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Community Feed</h1>
          <p className="text-muted-foreground text-sm mt-1">
            A safe space to share and support one another
          </p>
        </div>
        <Button 
          onClick={() => setIsCreateOpen(true)} 
          className="gap-2"
          data-testid="button-new-post"
        >
          <Plus className="h-4 w-4" />
          Share Your Story
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search threads..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-48" data-testid="select-filter">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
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

      <div className="space-y-6">
        {isLoading ? (
          <>
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-20 w-full" />
              </div>
            ))}
          </>
        ) : filteredThreads.length === 0 ? (
          <div className="text-center py-16 space-y-4">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto">
              <Sparkles className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="font-medium text-lg">No threads yet</h3>
            <p className="text-muted-foreground max-w-sm mx-auto">
              {searchQuery || categoryFilter !== "all"
                ? "No threads match your search. Try adjusting your filters."
                : "Be the first to share your experience and create a supportive space for others."}
            </p>
            {!searchQuery && categoryFilter === "all" && (
              <Button 
                onClick={() => setIsCreateOpen(true)}
                data-testid="button-first-post"
              >
                Share Your Story
              </Button>
            )}
          </div>
        ) : (
          filteredThreads.map((thread) => (
            <ThreadCard
              key={thread.id}
              thread={thread}
              onSupport={(id) => supportMutation.mutate(id)}
              hasSupported={supportedThreads.includes(thread.id)}
            />
          ))
        )}
      </div>

      <CreateThreadModal 
        open={isCreateOpen} 
        onOpenChange={setIsCreateOpen} 
      />
    </div>
  );
}
