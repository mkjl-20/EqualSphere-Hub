import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { categories } from "@shared/schema";
import { categoryConfig } from "./category-badge";
import { Shield, Upload, Lock, X } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { getAnonymousId, generateDisplayId } from "@/lib/anonymous";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";

const formSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters").max(200, "Title too long"),
  content: z.string().min(20, "Please share more about your experience (at least 20 characters)").max(5000, "Content too long"),
  category: z.string().min(1, "Please select a category"),
  isPrivate: z.boolean().default(false),
});

type FormValues = z.infer<typeof formSchema>;

interface CreateThreadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateThreadModal({ open, onOpenChange }: CreateThreadModalProps) {
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [files, setFiles] = useState<File[]>([]);
  const { data: me } = useQuery({ queryKey: ["/api/auth/me"] });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      content: "",
      category: "",
      isPrivate: false,
    },
  });

  const createThreadMutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const anonymousId = getAnonymousId();
      const displayId = generateDisplayId();

      const response = await apiRequest("POST", "/api/threads", {
        ...values,
        anonymousId,
        displayId,
      });

      const thread = await response.json();

      // Upload files if any
      if (files.length > 0) {
        const formData = new FormData();
        formData.append("threadId", thread.id);
        formData.append("anonymousId", anonymousId);
        files.forEach((file) => {
          formData.append("files", file);
        });

        await fetch("/api/files/upload", {
          method: "POST",
          body: formData,
        });
      }

      return thread;
    },
    onMutate: () => {
      // Close modal immediately for "instant" feel
      onOpenChange(false);
      toast({
        title: "Posting...",
        description: "Your story is being shared safely.",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/threads"] });
      queryClient.invalidateQueries({ queryKey: ["/api/threads/my"] });
      toast({
        title: "Shared safely",
        description: "Your experience has been posted anonymously.",
      });
      form.reset();
      setFiles([]);
      setStep(1);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create post. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (values: FormValues) => {
    console.log('Form submitted, current step:', step);
    console.log('Form values:', values);

    if (!me) {
      toast({ title: "Please login", description: "Login is required to share a thread." });
      window.location.href = "/login";
      return;
    }

    // Validate only current step fields before proceeding
    if (step === 1) {
      console.log('Validating step 1 fields...');
      const isValid = await form.trigger(['category', 'title']);
      console.log('Step 1 validation result:', isValid);
      console.log('Form errors:', form.formState.errors);

      if (isValid) {
        console.log('Moving to step 2');
        setStep(2);
      } else {
        toast({
          title: "Please complete all fields",
          description: "Category and title are required to continue.",
          variant: "destructive"
        });
      }
      return;
    }

    if (step === 2) {
      console.log('Validating step 2 fields...');
      const isValid = await form.trigger(['content']);
      console.log('Step 2 validation result:', isValid);
      console.log('Form errors:', form.formState.errors);

      if (isValid) {
        console.log('Moving to step 3');
        setStep(3);
      } else {
        toast({
          title: "Please complete all fields",
          description: "Story content is required (minimum 20 characters).",
          variant: "destructive"
        });
      }
      return;
    }

    // Step 3: Submit the form
    console.log('Submitting thread...');
    createThreadMutation.mutate(values);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
    }
  };

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const characterCount = form.watch("content")?.length || 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Share Your Experience
          </DialogTitle>
          <DialogDescription>
            Your identity is protected. Share your story to find support and resources.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-2 mb-6">
          {[1, 2, 3].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => s < step && setStep(s)}
              className={`flex-1 h-2 rounded-full transition-all ${s <= step ? "bg-primary" : "bg-muted"
                } ${s < step ? "cursor-pointer hover:bg-primary/80" : "cursor-default"}`}
              title={s < step ? `Go back to step ${s}` : undefined}
            />
          ))}
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {step === 1 && (
              <>
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>What type of experience is this?</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-category">
                            <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {categories.map((cat) => (
                            <SelectItem key={cat} value={cat} data-testid={`option-category-${cat}`}>
                              <span className="flex items-center gap-2">
                                {categoryConfig[cat].icon}
                                {categoryConfig[cat].label}
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        This helps us provide relevant resources and support.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Give your post a title</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="A brief summary of your experience"
                          {...field}
                          data-testid="input-title"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            )}

            {step === 2 && (
              <>
                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Share your experience</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Take your time. Share as much or as little as you feel comfortable with. This is a safe space."
                          className="min-h-48 font-serif resize-none"
                          {...field}
                          data-testid="input-content"
                        />
                      </FormControl>
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <FormMessage />
                        <span>{characterCount} / 5000</span>
                      </div>
                    </FormItem>
                  )}
                />

                <div className="space-y-4">
                  <FormLabel>Upload Evidence (Optional)</FormLabel>
                  <div
                    className="border-2 border-dashed rounded-lg p-6 text-center hover-elevate cursor-pointer transition-colors"
                    onClick={() => document.getElementById("file-upload")?.click()}
                  >
                    <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      Drag and drop files here, or click to select
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Images, PDFs, and documents accepted
                    </p>
                    <input
                      id="file-upload"
                      type="file"
                      multiple
                      accept="image/*,.pdf,.doc,.docx"
                      className="hidden"
                      onChange={handleFileChange}
                      data-testid="input-files"
                    />
                  </div>

                  {files.length > 0 && (
                    <div className="space-y-2">
                      {files.map((file, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-2 bg-muted rounded-md"
                        >
                          <span className="text-sm truncate">{file.name}</span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => removeFile(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Lock className="h-3 w-3" />
                    Files are stored securely and encrypted
                  </div>
                </div>
              </>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <div className="bg-muted rounded-lg p-4 space-y-3">
                  <h4 className="font-medium">Privacy Confirmation</h4>
                  <p className="text-sm text-muted-foreground">
                    Your post will be shared anonymously. No personal information
                    will be visible to other users.
                  </p>
                  <ul className="text-sm text-muted-foreground space-y-2">
                    <li className="flex items-center gap-2">
                      <Shield className="h-4 w-4 text-primary" />
                      Your identity is protected
                    </li>
                    <li className="flex items-center gap-2">
                      <Lock className="h-4 w-4 text-primary" />
                      Uploaded files are encrypted
                    </li>
                  </ul>
                </div>

                <FormField
                  control={form.control}
                  name="isPrivate"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Private Thread</FormLabel>
                        <FormDescription>
                          Only you and support resources can view this thread
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="switch-private"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            )}

            <div className="flex justify-end gap-4">

              {step < 3 ? (
                <Button
                  type="button"
                  className={step === 1 ? "w-full" : "ml-auto"}
                  onClick={async () => {
                    const fields = step === 1 ? ['category', 'title'] : ['content'];
                    const isValid = await form.trigger(fields as any);
                    if (isValid) {
                      setStep(step + 1);
                    } else {
                      toast({
                        title: "Required information",
                        description: step === 1
                          ? "Please provide both a category and a title."
                          : "Please share at least 20 characters of your experience.",
                        variant: "destructive"
                      });
                    }
                  }}
                  data-testid="button-next"
                >
                  Continue
                </Button>
              ) : (
                <Button
                  type="submit"
                  className="ml-auto"
                  disabled={createThreadMutation.isPending}
                  data-testid="button-submit"
                >
                  {createThreadMutation.isPending ? "Sharing..." : "Share Safely"}
                </Button>
              )}
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
