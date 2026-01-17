import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CategoryBadge } from "./category-badge";
import { MessageCircle, Lock, MoreVertical } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { type Thread, type Category } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { Link } from "wouter";

interface ThreadCardProps {
  thread: Thread;
}

export function ThreadCard({ thread }: ThreadCardProps) {
  const timeAgo = formatDistanceToNow(new Date(thread.createdAt), { addSuffix: true });

  return (
    <Card
      className="group hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 border-muted/50 hover:border-primary/20 rounded-2xl overflow-hidden bg-gradient-to-br from-card via-card to-card/50"
      data-testid={`card-thread-${thread.id}`}
    >
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 pb-3">
        <div className="flex flex-col gap-2 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5" data-testid={`text-author-${thread.id}`}>
              <div className="h-2 w-2 rounded-full bg-primary/70 animate-pulse-subtle" />
              {thread.displayId}
            </span>
            <span className="text-xs text-muted-foreground/70">
              {timeAgo}
            </span>
            {thread.isPrivate && (
              <Lock className="h-3 w-3 text-muted-foreground" />
            )}
          </div>
          <CategoryBadge category={thread.category as Category} />
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2 opacity-0 group-hover:opacity-100 transition-opacity">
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
      </CardHeader>

      <CardContent className="pb-4">
        <Link href={`/thread/${thread.id}`}>
          <h3
            className="font-semibold text-base sm:text-lg mb-2 cursor-pointer group-hover:text-primary transition-colors line-clamp-2"
            data-testid={`text-title-${thread.id}`}
          >
            {thread.title}
          </h3>
        </Link>
        <p
          className="text-muted-foreground line-clamp-3 font-serif leading-relaxed text-xs sm:text-sm"
          data-testid={`text-content-${thread.id}`}
        >
          {thread.content}
        </p>
      </CardContent>

      <CardFooter className="flex items-center justify-between gap-4 pt-0 border-t border-muted/30 mt-2 pt-4">
        <div className="flex items-center gap-4">
          <Link href={`/thread/${thread.id}`}>
            <Button
              variant="ghost"
              size="sm"
              className="gap-2 hover:text-primary transition-colors"
              data-testid={`button-replies-${thread.id}`}
            >
              <MessageCircle className="h-4 w-4" />
              <span className="font-medium">{thread.replyCount}</span>
            </Button>
          </Link>
        </div>

        <Link href={`/thread/${thread.id}`}>
          <Button
            variant="outline"
            size="sm"
            className="rounded-full hover:bg-primary hover:text-primary-foreground transition-all shadow-sm hover:shadow-md"
            data-testid={`button-view-${thread.id}`}
          >
            View Thread
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
