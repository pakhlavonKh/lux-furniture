// src/hooks/useOrderAgain.ts
import { useNavigate } from "react-router-dom";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useToast } from "@/hooks/use-toast";
import type { Order } from "@/hooks/profileHooks";
import { addOrderToCart } from "@/lib/orders";

/** Puts a past order into the calculation and opens it. */
export function useOrderAgain() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const navigate = useNavigate();
  return (order: Order) => {
    if (addOrderToCart(order) > 0) {
      toast({ title: t("profile.orderAgainDone") });
      navigate("/cart");
    } else {
      toast({ title: t("profile.orderAgainFailed"), variant: "destructive" });
    }
  };
}
