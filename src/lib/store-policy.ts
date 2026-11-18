/** Confirmed store policy, shared by merchant search data. */
export const STORE_POLICY = {
  returnWindowDays: 3,
  outsideLagosDelivery: { minDays: 1, maxDays: 2 },
} as const;