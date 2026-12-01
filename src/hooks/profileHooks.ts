import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

type PaymentMethod = "manual" | "payme" | "click" | "uzum";

export interface MeUser {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
}

export interface OrderItem {
  nameSnapshot: string;
  quantity: number;
  priceSnapshot?: number;
  totalItemPrice: number;
  variantSnapshot?: { sku?: string; size?: string; color?: string; material?: string };
  // Populated by /api/orders/my and /api/orders/:id
  product?: {
    _id?: string;
    slug?: string;
    name?: { en?: string; ru?: string; uz?: string } | string;
    images?: { url: string; isPrimary?: boolean }[];
  } | string;
}

export interface DeliveryAddress {
  fullName?: string;
  phone?: string;
  city?: string;
  address?: string;
}

export interface Order {
  _id: string;
  orderNumber?: string;
  orderStatus?: string;
  grandTotal?: number;
  createdAt?: string;
  items?: OrderItem[];
  deliveryAddress?: DeliveryAddress;
  paymentMethod?: PaymentMethod | string;
  paymentStatus?: string;
}

function getAuthToken(): string | null {
  try {
    return localStorage.getItem("authToken");
  } catch {
    return null;
  }
}

export function useUser() {
  const token = getAuthToken();

  return useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      const res = await apiFetch<{ success: boolean; user: MeUser }>("/api/users/me");
      return res.user;
    },
    enabled: !!token,
    retry: false,
  });
}

export function useOrders() {
  const token = getAuthToken();

  return useQuery({
    queryKey: ["orders"],
    queryFn: async () => {
      const res = await apiFetch<{ success: boolean; orders: Order[] }>("/api/orders/my");
      return res.orders;
    },
    enabled: !!token,
    retry: false,
  });
}

export function useOrder(id?: string) {
  const token = getAuthToken();

  return useQuery({
    queryKey: ["order", id],
    queryFn: async () => {
      const res = await apiFetch<{ success: boolean; data: Order }>(`/api/orders/${encodeURIComponent(id!)}`);
      return res.data;
    },
    enabled: !!token && !!id,
    retry: false,
  });
}

export type UpdateProfilePayload = {
  fullAddress: string;
  phone?: string;
};

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) =>
      apiFetch("/api/users/me", {
        method: "PUT",
        body: JSON.stringify({
          address: payload.fullAddress,
          ...(payload.phone !== undefined && { phone: payload.phone }),
        }),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["me"] });
    },
  });
}
