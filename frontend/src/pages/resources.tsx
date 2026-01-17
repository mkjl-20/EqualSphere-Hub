import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ResourceCard } from "@/components/resource-card";
import { LeavingWarningModal } from "@/components/leaving-warning-modal";
import { 
  Search, 
  Scale, 
  Heart, 
  Phone, 
  Users,
  AlertTriangle
} from "lucide-react";
import { type Resource } from "@shared/schema";

const categoryInfo = {
  legal: { 
    icon: Scale, 
    label: "Legal Assistance",
    description: "Find legal aid organizations and advocacy services"
  },
  mental_health: { 
    icon: Heart, 
    label: "Mental Health",
    description: "Counseling, therapy, and emotional support resources"
  },
  crisis: { 
    icon: Phone, 
    label: "Crisis Support",
    description: "Immediate help for emergency situations"
  },
  community: { 
    icon: Users, 
    label: "Community",
    description: "Support groups and community organizations"
  },
};

export default function Resources() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [leavingUrl, setLeavingUrl] = useState<string | null>(null);

  const { data: resources = [], isLoading } = useQuery<Resource[]>({
    queryKey: ["/api/resources"],
  });

  const emergencyResources = resources.filter((r) => r.isEmergency);
  
  const filteredResources = resources.filter((resource) => {
    const matchesSearch = searchQuery === "" ||
      resource.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = activeTab === "all" || resource.category === activeTab;
    
    return matchesSearch && matchesCategory;
  });

  const handleExternalLink = (url: string) => {
    setLeavingUrl(url);
  };

  const confirmLeave = () => {
    if (leavingUrl) {
      window.open(leavingUrl, "_blank", "noopener,noreferrer");
      setLeavingUrl(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Resource Directory</h1>
        <p className="text-muted-foreground mt-1">
          Curated resources to help you find the support you need
        </p>
      </div>

      {emergencyResources.length > 0 && (
        <Card className="border-destructive bg-destructive/5">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Emergency Resources
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {emergencyResources.map((resource) => (
                <ResourceCard 
                  key={resource.id} 
                  resource={resource}
                  onContactClick={resource.contactType === "web" 
                    ? () => handleExternalLink(resource.contactValue)
                    : undefined
                  }
                />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search resources..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-resources"
          />
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="w-full sm:w-auto flex-wrap h-auto gap-1 p-1" data-testid="tabs-categories">
          <TabsTrigger value="all" className="gap-2" data-testid="tab-all">
            All
          </TabsTrigger>
          {Object.entries(categoryInfo).map(([key, info]) => (
            <TabsTrigger key={key} value={key} className="gap-2" data-testid={`tab-${key}`}>
              <info.icon className="h-4 w-4" />
              <span className="hidden sm:inline">{info.label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          {isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Skeleton key={i} className="h-48" />
              ))}
            </div>
          ) : filteredResources.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Search className="h-8 w-8 mx-auto mb-3 text-muted-foreground" />
                <h3 className="font-medium mb-2">No resources found</h3>
                <p className="text-muted-foreground text-sm max-w-sm mx-auto">
                  {searchQuery 
                    ? "Try adjusting your search terms."
                    : "Resources for this category are being added."}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredResources.filter(r => !r.isEmergency).map((resource) => (
                <ResourceCard 
                  key={resource.id} 
                  resource={resource}
                  onContactClick={resource.contactType === "web" 
                    ? () => handleExternalLink(resource.contactValue)
                    : undefined
                  }
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <LeavingWarningModal
        open={!!leavingUrl}
        url={leavingUrl || ""}
        onOpenChange={() => setLeavingUrl(null)}
        onConfirm={confirmLeave}
      />
    </div>
  );
}
