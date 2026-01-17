import { useState } from "react";
import { useParams, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { CategoryBadge } from "@/components/category-badge";
import {
  ArrowLeft,
  MessageCircle,
  Lock,
  Send,
  Image as ImageIcon,
  FileText,
  Shield,
  MoreVertical
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { type Thread, type Reply, type File, type Category } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { apiRequest, queryClient, getQueryFn } from "@/lib/queryClient";
import { getAnonymousId, generateDisplayId } from "@/lib/anonymous";
import { useToast } from "@/hooks/use-toast";

const replySchema = z.object({
  content: z.string().min(1, "Please enter a reply").max(2000),
});

type ReplyFormValues = z.infer<typeof replySchema>;

export default function ThreadDetail() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const anonymousId = getAnonymousId();

  const { data: thread, isLoading: threadLoading } = useQuery<Thread>({
    queryKey: ["/api/threads", id],
  });

  const { data: replies = [], isLoading: repliesLoading } = useQuery<Reply[]>({
    queryKey: ["/api/threads", id, "replies"],
  });

  const { data: files = [] } = useQuery<File[]>({
    queryKey: ["/api/threads", id, "files"],
  });
  const { data: me } = useQuery({
    queryKey: ["/api/auth/me"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    retry: false
  });

  const form = useForm<ReplyFormValues>({
    resolver: zodResolver(replySchema),
    defaultValues: {
      content: "",
    },
  });



  const replyMutation = useMutation({
    mutationFn: async (values: ReplyFormValues) => {
      await apiRequest("POST", `/api/threads/${id}/replies`, {
        ...values,
        anonymousId,
        displayId: generateDisplayId(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/threads", id, "replies"] });
      queryClient.invalidateQueries({ queryKey: ["/api/threads", id] });
      form.reset();
      toast({
        title: "Reply posted",
        description: "Your supportive message has been shared.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to post reply. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (values: ReplyFormValues) => {
    if (!me) {
      toast({
        title: "Authentication Required",
        description: "Please login to share a reply.",
      });
      return;
    }
    replyMutation.mutate(values);
  };

  if (threadLoading) {
    return (
      <div className="max-w-3xl mx-auto py-6 px-4 space-y-6">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!thread) {
    return (
      <div className="max-w-3xl mx-auto py-16 px-4 text-center space-y-4">
        <h2 className="text-xl font-semibold">Thread not found</h2>
        <p className="text-muted-foreground">
          This thread may have been removed or you don't have access.
        </p>
        <Link href="/">
          <Button data-testid="button-back-home">Back to Feed</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-6 px-4 space-y-6">
      <Link href="/">
        <Button variant="ghost" className="gap-2" data-testid="button-back">
          <ArrowLeft className="h-4 w-4" />
          Back to Feed
        </Button>
      </Link>

      <Card data-testid="card-thread-detail">
        <CardHeader className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium text-muted-foreground">
              {thread.displayId}
            </span>
            <span className="text-xs text-muted-foreground">
              {formatDistanceToNow(new Date(thread.createdAt), { addSuffix: true })}
            </span>
            {thread.isPrivate && (
              <Badge variant="secondary" className="gap-1">
                <Lock className="h-3 w-3" />
                Private
              </Badge>
            )}
            <div className="ml-auto">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreVertical className="h-4 w-4" />
                    <span className="sr-only">More options</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem className="text-destructive">
                    Report Content
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    Block User
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          <CategoryBadge category={thread.category as Category} size="default" />
          <h1 className="text-2xl font-semibold" data-testid="text-thread-title">
            {thread.title}
          </h1>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="font-serif text-lg leading-relaxed whitespace-pre-wrap" data-testid="text-thread-content">
            {thread.content}
          </p>

          {files.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Shield className="h-4 w-4" />
                <span>Attached Evidence (Securely Stored)</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {files.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center gap-2 p-3 bg-muted rounded-lg"
                    data-testid={`file-${file.id}`}
                  >
                    {file.mimeType.startsWith("image/") ? (
                      <ImageIcon className="h-4 w-4" />
                    ) : (
                      <FileText className="h-4 w-4" />
                    )}
                    <span className="text-sm truncate">{file.originalName}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <Separator />

          <div className="flex items-center gap-4">


            <div className="flex items-center gap-2 text-muted-foreground">
              <MessageCircle className="h-4 w-4" />
              <span>{thread.replyCount} Replies</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Supportive Responses</h2>

        <Card>
          <CardContent className="pt-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Textarea
                          placeholder="Share words of support or helpful advice..."
                          className="min-h-24 resize-none"
                          {...field}
                          data-testid="input-reply"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex justify-end">
                  <Button
                    type="submit"
                    className="gap-2"
                    disabled={replyMutation.isPending}
                    data-testid="button-submit-reply"
                  >
                    <Send className="h-4 w-4" />
                    {replyMutation.isPending ? "Posting..." : "Post Reply"}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        {repliesLoading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        ) : replies.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center">
              <MessageCircle className="h-8 w-8 mx-auto mb-3 text-muted-foreground" />
              <p className="text-muted-foreground">
                No responses yet. Be the first to offer support.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {replies.map((reply) => (
              <Card key={reply.id} data-testid={`card-reply-${reply.id}`}>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-sm font-medium text-muted-foreground">
                      {reply.displayId}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(reply.createdAt), { addSuffix: true })}
                    </span>
                    <div className="ml-auto">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-6 w-6">
                            <MoreVertical className="h-3 w-3" />
                            <span className="sr-only">More options</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem className="text-destructive">
                            Report Reply
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            Block User
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  <p className="font-serif whitespace-pre-wrap">{reply.content}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
