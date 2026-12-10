// Shared by the order form and its server action. Slots split the courier's
// published hours (08:00 – 17:00).
export const orderSlots = ["any", "08:00 – 11:00", "11:00 – 14:00", "14:00 – 17:00"] as const;

export type OrderField = "name" | "phone" | "email" | "address" | "date" | "details";

export type OrderState = { status: "idle" | "sent" | "failed" } | { status: "invalid"; errors: OrderField[] };
