// src/hooks/use-toast.ts
//
// Compatibility layer: the app was written against shadcn's useToast(), but only
// the Sonner <Toaster /> is mounted (App.tsx), so those toasts were never shown —
// failed logins, contact form results and checkout errors were silent.
// Every toast now goes through Sonner, keeping the old call signature.
import type { ReactNode } from "react";
import { toast as sonner } from "sonner";

export interface ToastOptions {
  title?: ReactNode;
  description?: ReactNode;
  variant?: "default" | "destructive";
  duration?: number;
}

export function toast({ title, description, variant, duration }: ToastOptions) {
  const message = title ?? description ?? "";
  const options = {
    description: title ? description : undefined,
    duration,
  };
  const id =
    variant === "destructive" ? sonner.error(message, options) : sonner.success(message, options);
  return {
    id: String(id),
    dismiss: () => sonner.dismiss(id),
  };
}

export function useToast() {
  return {
    toast,
    dismiss: (id?: string | number) => sonner.dismiss(id),
  };
}
