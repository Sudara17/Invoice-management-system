import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export const API_BASE_URL = import.meta.env.VITE_API_URL || "";
