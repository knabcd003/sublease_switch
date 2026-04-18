import { Report } from "@/types";
import { STORAGE_KEYS } from "./keys";
import { v4 as uuidv4 } from "uuid";

export function getReports(): Report[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.REPORTS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function appendReport(
  report: Omit<Report, "id" | "createdAt" | "status">
): Report {
  const reports = getReports();
  const newReport: Report = {
    ...report,
    id: uuidv4(),
    createdAt: new Date().toISOString(),
    status: "pending",
  };
  localStorage.setItem(
    STORAGE_KEYS.REPORTS,
    JSON.stringify([...reports, newReport])
  );
  return newReport;
}
