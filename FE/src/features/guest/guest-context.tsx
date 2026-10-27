"use client";
import { createContext, useContext } from "react";
const GuestContext = createContext(false);
export function GuestProvider({ children }: { children: React.ReactNode }) { return <GuestContext.Provider value={true}>{children}</GuestContext.Provider>; }
export function useGuest() { return useContext(GuestContext); }
