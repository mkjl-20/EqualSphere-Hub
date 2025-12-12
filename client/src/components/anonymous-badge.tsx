import { Shield } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function AnonymousBadge() {
  return (
    <Badge 
      variant="secondary" 
      className="gap-1 text-xs"
      data-testid="badge-anonymous-mode"
    >
      <Shield className="h-3 w-3" />
      Anonymous Mode Active
    </Badge>
  );
}
