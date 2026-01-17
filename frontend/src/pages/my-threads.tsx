import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { ThreadCard } from "@/components/thread-card";
import { CreateThreadModal } from "@/components/create-thread-modal";
import { Plus, FileText, Lock } from "lucide-react";
import { type Thread } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { getAnonymousId } from "@/lib/anonymous";

export default function MyThreads() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const anonymousId = getAnonymousId();

  const { data: me } = useQuery({ queryKey: ["/api/auth/me"], retry: false });
  const { data: threads = [], isLoading } = useQuery<Thread[]>({
    queryKey: ["/api/threads/my", anonymousId, me?.id],
  });



  return (
    <div className="max-w-3xl mx-auto py-6 px-4 space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">My Threads</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Posts you've shared in this browser session
          </p>
        </div>

      </div>

      <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg">
        <Lock className="h-4 w-4" />
        <span>Your threads are securely linked to your account and visible only to you.</span>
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
        ) : threads.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center space-y-4">
              <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto">
                <FileText className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="font-medium text-lg">No threads yet</h3>
              <p className="text-muted-foreground max-w-sm mx-auto">
                You haven't shared any experiences yet. Your posts are stored anonymously
                and securely linked to your account.
              </p>

            </CardContent>
          </Card>
        ) : (
          threads.map((thread) => (
            <ThreadCard
              key={thread.id}
              thread={thread}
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
