import { Badge } from "@/components/ui/badge";
import { type Category } from "@shared/schema";
import { 
  AlertTriangle, 
  Users, 
  ShieldAlert, 
  Home, 
  Briefcase, 
  Flame,
  AlertCircle,
  HelpCircle
} from "lucide-react";

const categoryConfig: Record<Category, { label: string; icon: React.ReactNode }> = {
  bullying: { label: "Bullying", icon: <Users className="h-3 w-3" /> },
  discrimination: { label: "Discrimination", icon: <ShieldAlert className="h-3 w-3" /> },
  harassment: { label: "Harassment", icon: <AlertTriangle className="h-3 w-3" /> },
  domestic_violence: { label: "Domestic Violence", icon: <Home className="h-3 w-3" /> },
  workplace_abuse: { label: "Workplace Abuse", icon: <Briefcase className="h-3 w-3" /> },
  hate_crime: { label: "Hate Crime", icon: <Flame className="h-3 w-3" /> },
  sexual_assault: { label: "Sexual Assault", icon: <AlertCircle className="h-3 w-3" /> },
  other: { label: "Other", icon: <HelpCircle className="h-3 w-3" /> },
};

interface CategoryBadgeProps {
  category: Category;
  size?: "sm" | "default";
}

export function CategoryBadge({ category, size = "sm" }: CategoryBadgeProps) {
  const config = categoryConfig[category] || categoryConfig.other;
  
  return (
    <Badge 
      variant="outline" 
      className={`gap-1 ${size === "sm" ? "text-xs" : ""}`}
      data-testid={`badge-category-${category}`}
    >
      {config.icon}
      {config.label}
    </Badge>
  );
}

export function getCategoryLabel(category: Category): string {
  return categoryConfig[category]?.label || "Other";
}

export { categoryConfig };
