import { Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function EmergencyButton() {
  const handleEmergency = () => {
    window.location.href = "tel:911";
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="destructive"
          size="icon"
          className="fixed bottom-4 left-4 z-50 h-12 w-12 rounded-full shadow-lg md:hidden"
          onClick={handleEmergency}
          data-testid="button-emergency"
        >
          <Phone className="h-5 w-5" />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="right">
        <p>Call Emergency Services</p>
      </TooltipContent>
    </Tooltip>
  );
}
