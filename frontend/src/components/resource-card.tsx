import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Phone, 
  Globe, 
  MessageCircle, 
  Mail, 
  Clock, 
  AlertTriangle,
  ExternalLink
} from "lucide-react";
import { type Resource } from "@shared/schema";

interface ResourceCardProps {
  resource: Resource;
  onContactClick?: () => void;
}

const contactIcons = {
  phone: Phone,
  web: Globe,
  chat: MessageCircle,
  email: Mail,
};

export function ResourceCard({ resource, onContactClick }: ResourceCardProps) {
  const ContactIcon = contactIcons[resource.contactType as keyof typeof contactIcons] || Globe;
  
  const handleContact = () => {
    if (onContactClick) {
      onContactClick();
      return;
    }
    
    if (resource.contactType === "phone") {
      window.location.href = `tel:${resource.contactValue}`;
    } else if (resource.contactType === "web") {
      window.open(resource.contactValue, "_blank", "noopener,noreferrer");
    } else if (resource.contactType === "email") {
      window.location.href = `mailto:${resource.contactValue}`;
    }
  };

  return (
    <Card 
      className={`hover-elevate ${resource.isEmergency ? "border-destructive" : ""}`}
      data-testid={`card-resource-${resource.id}`}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-4">
          <CardTitle className="text-lg" data-testid={`text-resource-name-${resource.id}`}>
            {resource.name}
          </CardTitle>
          <div className="flex items-center gap-2">
            {resource.isEmergency && (
              <Badge variant="destructive" className="gap-1">
                <AlertTriangle className="h-3 w-3" />
                Emergency
              </Badge>
            )}
            {resource.is24Hours && (
              <Badge variant="secondary" className="gap-1">
                <Clock className="h-3 w-3" />
                24/7
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          {resource.description}
        </p>
        <Button 
          className="w-full gap-2"
          variant={resource.isEmergency ? "destructive" : "default"}
          onClick={handleContact}
          data-testid={`button-contact-${resource.id}`}
        >
          <ContactIcon className="h-4 w-4" />
          {resource.contactType === "phone" && resource.contactValue}
          {resource.contactType === "web" && (
            <>
              Visit Website
              <ExternalLink className="h-3 w-3" />
            </>
          )}
          {resource.contactType === "chat" && "Start Chat"}
          {resource.contactType === "email" && "Send Email"}
        </Button>
      </CardContent>
    </Card>
  );
}
