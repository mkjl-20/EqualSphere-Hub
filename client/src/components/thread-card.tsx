import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CategoryBadge } from "./category-badge";
import { Heart, MessageCircle, Lock } from "lucide-react";
import { type Thread, type Category } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { Link } from "wouter";

interface ThreadCardProps {
  thread: Thread;
  onSupport?: (threadId: string) => void;
  hasSupported?: boolean;
}

export function ThreadCard({ thread, onSupport, hasSupported = false }: ThreadCardProps) {
  const timeAgo = formatDistanceToNow(new Date(thread.createdAt), { addSuffix: true });
  
  return (
    <Card 
      className="hover-elevate transition-all"
      data-testid={`card-thread-${thread.id}`}
    >
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 pb-3">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-medium text-muted-foreground" data-testid={`text-author-${thread.id}`}>
              {thread.displayId}
            </span>
            <span className="text-xs text-muted-foreground">
              {timeAgo}
            </span>
            {thread.isPrivate && (
              <Lock className="h-3 w-3 text-muted-foreground" />
            )}
          </div>
          <CategoryBadge category={thread.category as Category} />
        </div>
      </CardHeader>
      
      <CardContent className="pb-4">
        <Link href={`/thread/${thread.id}`}>
          <h3 
            className="font-semibold text-lg mb-2 cursor-pointer"
            data-testid={`text-title-${thread.id}`}
          >
            {thread.title}
          </h3>
        </Link>
        <p 
          className="text-muted-foreground line-clamp-3 font-serif"
          data-testid={`text-content-${thread.id}`}
        >
          {thread.content}
        </p>
      </CardContent>
      
      <CardFooter className="flex items-center justify-between gap-4 pt-0">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            className={`gap-2 ${hasSupported ? "text-primary" : ""}`}
            onClick={() => onSupport?.(thread.id)}
            data-testid={`button-support-${thread.id}`}
          >
            <Heart className={`h-4 w-4 ${hasSupported ? "fill-current" : ""}`} />
            <span>{thread.supportCount}</span>
          </Button>
          
          <Link href={`/thread/${thread.id}`}>
            <Button
              variant="ghost"
              size="sm"
              className="gap-2"
              data-testid={`button-replies-${thread.id}`}
            >
              <MessageCircle className="h-4 w-4" />
              <span>{thread.replyCount}</span>
            </Button>
          </Link>
        </div>
        
        <Link href={`/thread/${thread.id}`}>
          <Button 
            variant="outline" 
            size="sm"
            data-testid={`button-view-${thread.id}`}
          >
            View Thread
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
