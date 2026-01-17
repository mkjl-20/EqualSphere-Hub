import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ExternalLink } from "lucide-react";

interface LeavingWarningModalProps {
  open: boolean;
  url: string;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function LeavingWarningModal({
  open,
  url,
  onOpenChange,
  onConfirm,
}: LeavingWarningModalProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <ExternalLink className="h-5 w-5" />
            You're leaving Equalsphere
          </AlertDialogTitle>
          <AlertDialogDescription className="space-y-2">
            <p>
              You're about to visit an external website. This link will take you
              outside of Equalsphere Hub.
            </p>
            <p className="font-mono text-xs bg-muted p-2 rounded break-all">
              {url}
            </p>
            <p>
              Equalsphere is not responsible for the content or privacy practices
              of external websites.
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel data-testid="button-cancel-leave">Stay Here</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} data-testid="button-confirm-leave">
            Continue
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
