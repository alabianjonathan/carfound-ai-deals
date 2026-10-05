import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import type { CartDTO, UseCase, VehicleSelection } from "./types";
import { addToCart, clearCart, getCart, saveSessionVehicle, updateCartItem } from "./cart.functions";

const VEHICLE_KEY = "cang.vehicle.v1";
const TOKEN_KEY = "cang.session.v1";
const USECASE_KEY = "cang.usecase.v1";

interface SessionCtx {
  hydrated: boolean;
  token: string | null;
  vehicle: VehicleSelection | null;
  useCase: UseCase | null;
  setVehicle: (v: VehicleSelection | null) => void;
  setUseCase: (u: UseCase | null) => void;
}

const Ctx = createContext<SessionCtx | null>(null);

function uuid() {
  const c: Crypto | undefined = typeof globalThis === "undefined" ? undefined : globalThis.crypto;
  if (c && typeof c.randomUUID === "function") return c.randomUUID();
  // Fallback still uses a cryptographically secure source (never Math.random).
  if (!c) throw new Error("Secure random source unavailable");
  const b = new Uint8Array(16);
  c.getRandomValues(b);
  b[6] = ((b[6] ?? 0) & 0x0f) | 0x40;
  b[8] = ((b[8] ?? 0) & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [vehicle, setVehicleState] = useState<VehicleSelection | null>(null);
  const [useCase, setUseCaseState] = useState<UseCase | null>(null);
  const persist = useServerFn(saveSessionVehicle);

  useEffect(() => {
    try {
      let t = localStorage.getItem(TOKEN_KEY);
      if (!t) {
        t = uuid();
        localStorage.setItem(TOKEN_KEY, t);
      }
      setToken(t);
      const v = localStorage.getItem(VEHICLE_KEY);
      if (v) setVehicleState(JSON.parse(v) as VehicleSelection);
      const u = localStorage.getItem(USECASE_KEY);
      if (u) setUseCaseState(u as UseCase);
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, []);

  const setVehicle = useCallback(
    (v: VehicleSelection | null) => {
      setVehicleState(v);
      try {
        if (v) localStorage.setItem(VEHICLE_KEY, JSON.stringify(v));
        else localStorage.removeItem(VEHICLE_KEY);
      } catch {
        /* ignore */
      }
      if (token) {
        void persist({ data: { sessionToken: token, makeId: v?.makeId ?? null, modelId: v?.modelId ?? null, year: v?.year ?? null } }).catch(() => {});
      }
    },
    [token, persist],
  );

  const setUseCase = useCallback((u: UseCase | null) => {
    setUseCaseState(u);
    try {
      if (u) localStorage.setItem(USECASE_KEY, u);
      else localStorage.removeItem(USECASE_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo(() => ({ hydrated, token, vehicle, useCase, setVehicle, setUseCase }), [hydrated, token, vehicle, useCase, setVehicle, setUseCase]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSession() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSession outside SessionProvider");
  return ctx;
}

export function useVehicle() {
  const { vehicle, setVehicle, hydrated } = useSession();
  return { vehicle, setVehicle, hydrated };
}

const EMPTY: CartDTO = { items: [], subtotal: 0, count: 0 };

export function useCart() {
  const { token } = useSession();
  const qc = useQueryClient();
  const fetchCart = useServerFn(getCart);
  const addFn = useServerFn(addToCart);
  const updateFn = useServerFn(updateCartItem);
  const clearFn = useServerFn(clearCart);
  const key = ["cart", token];

  const query = useQuery({
    queryKey: key,
    queryFn: () => fetchCart({ data: { sessionToken: token! } }),
    enabled: !!token,
    staleTime: 30_000,
  });

  const add = useMutation({
    mutationFn: (items: { productId: string; quantity: number }[]) => addFn({ data: { sessionToken: token!, items } }),
    onSuccess: (data, items) => {
      qc.setQueryData(key, data);
      toast.success(items.length > 1 ? `${items.length} items added to cart` : "Added to cart");
    },
    onError: () => toast.error("Couldn't add to cart. Please try again."),
  });
  const update = useMutation({
    mutationFn: (v: { itemId: string; quantity: number }) => updateFn({ data: { sessionToken: token!, ...v } }),
    onSuccess: (data) => qc.setQueryData(key, data),
  });
  const clear = useMutation({
    mutationFn: () => clearFn({ data: { sessionToken: token! } }),
    onSuccess: (data) => qc.setQueryData(key, data),
  });

  return {
    cart: query.data ?? EMPTY,
    loading: query.isLoading,
    ready: !!token,
    addItems: (items: { productId: string; quantity: number }[]) => add.mutate(items),
    addOne: (productId: string) => add.mutate([{ productId, quantity: 1 }]),
    adding: add.isPending,
    setQuantity: (itemId: string, quantity: number) => update.mutate({ itemId, quantity }),
    remove: (itemId: string) => update.mutate({ itemId, quantity: 0 }),
    clear: () => clear.mutate(),
  };
}
