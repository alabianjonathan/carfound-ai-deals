import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import type { CartDTO, UseCase, VehicleSelection } from "./types";
import { priceCart } from "./cart.functions";
import { createSessionToken } from "./session-token";
import { INSTALL_CART_KEY } from "./mobile-prompts";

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

export function SessionProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [vehicle, setVehicleState] = useState<VehicleSelection | null>(null);
  const [useCase, setUseCaseState] = useState<UseCase | null>(null);

  useEffect(() => {
    try {
      let t = localStorage.getItem(TOKEN_KEY);
      if (!t) {
        t = createSessionToken();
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
    },
    [],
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

const CART_KEY = "cang.cart.v1";
type Line = { productId: string; quantity: number };

function readLines(): Line[] {
  try {
    const v = JSON.parse(localStorage.getItem(CART_KEY) ?? "[]") as Line[];
    return Array.isArray(v) ? v.filter((l) => typeof l.productId === "string" && l.quantity > 0) : [];
  } catch {
    return [];
  }
}

function writeLines(lines: Line[]) {
  try { localStorage.setItem(CART_KEY, JSON.stringify(lines)); } catch { /* Cart stays for this page only. */ }
}

export function useCart() {
  const { token } = useSession();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const price = useServerFn(priceCart);
  const key = ["cart", token];

  const query = useQuery({
    queryKey: key,
    queryFn: () => price({ data: { items: readLines() } }),
    enabled: !!token,
    staleTime: 30_000,
  });

  const change = async (fn: (lines: Line[]) => Line[]) => {
    const next = fn(readLines()).filter((l) => l.quantity > 0).map((l) => ({ ...l, quantity: Math.min(20, l.quantity) }));
    writeLines(next);
    return price({ data: { items: next } });
  };

  const add = useMutation({
    mutationFn: (items: Line[]) => change((lines) => {
      const out = [...lines];
      for (const it of items) {
        const hit = out.find((l) => l.productId === it.productId);
        if (hit) hit.quantity += it.quantity; else out.push({ ...it });
      }
      return out;
    }),
    onSuccess: (data, items) => {
      qc.setQueryData(key, data);
      try { sessionStorage.setItem(INSTALL_CART_KEY, "1"); } catch { /* Keep cart available without browser storage. */ }
      window.dispatchEvent(new Event("caraccessories:cart-added"));
      toast.success(items.length > 1 ? `${items.length} items added to cart` : "Added to cart", {
        action: {
          label: "View Cart",
          onClick: () => { void navigate({ to: "/cart" }); },
        },
      });
    },
    onError: () => toast.error("Couldn't add to cart. Please try again."),
  });
  const update = useMutation({
    mutationFn: (v: { itemId: string; quantity: number }) => change((lines) => lines.map((l) => (l.productId === v.itemId ? { ...l, quantity: v.quantity } : l))),
    onSuccess: (data) => qc.setQueryData(key, data),
  });
  const clear = useMutation({
    mutationFn: () => change(() => []),
    onSuccess: (data) => qc.setQueryData(key, data),
  });

  return {
    cart: query.data ?? EMPTY,
    loading: query.isLoading,
    ready: !!token,
    addItems: (items: Line[]) => add.mutate(items),
    addOne: (productId: string) => add.mutate([{ productId, quantity: 1 }]),
    adding: add.isPending,
    setQuantity: (itemId: string, quantity: number) => update.mutate({ itemId, quantity }),
    remove: (itemId: string) => update.mutate({ itemId, quantity: 0 }),
    clear: () => clear.mutate(),
  };
}
