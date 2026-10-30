export type AdminAccount = { id: string; email: string | null; displayName: string | null; status: "active" | "deleting" | "disabled"; roles: ("USER" | "ADMIN")[]; createdAt: string };
export type AdminAccountPage = { items: AdminAccount[]; page: number; size: number; total: number; hasMore: boolean };
