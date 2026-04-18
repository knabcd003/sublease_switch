import { clsx, type ClassValue } from "clsx";
import { format, parseISO } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatDate(iso: string): string {
  try {
    return format(parseISO(iso), "MMM d, yyyy");
  } catch {
    return iso;
  }
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function truncate(str: string, len: number): string {
  return str.length > len ? str.slice(0, len) + "…" : str;
}

export const TOP_CITIES = [
  "New York",
  "San Francisco",
  "Los Angeles",
  "Chicago",
  "Boston",
  "Seattle",
  "Austin",
  "Washington",
  "Miami",
  "Denver",
  "Atlanta",
  "Dallas",
  "Houston",
  "Philadelphia",
  "Minneapolis",
  "Portland",
  "Nashville",
  "San Diego",
  "Phoenix",
  "Detroit",
  "Pittsburgh",
  "Raleigh",
  "Charlotte",
  "Salt Lake City",
  "Columbus",
];
