export const MATCH_LEVELS = [
  { value: "CLUB", label: "Club Match" },
  { value: "ZONAL", label: "Zonal Match" },
  { value: "DISTRICT", label: "District Match" },
  { value: "UNIVERSITY", label: "University Match" },
  { value: "CORPORATE", label: "Corporate Match" },
  { value: "DIVISION_5", label: "Division 5" },
  { value: "DIVISION_4", label: "Division 4" },
  { value: "DIVISION_3", label: "Division 3" },
  { value: "DIVISION_2", label: "Division 2" },
  { value: "DIVISION_1", label: "Division 1" },
  { value: "STATE", label: "State Match" },
  { value: "NATIONAL", label: "National Match" },
  { value: "INTERNATIONAL", label: "International Match" },
] as const;

export type MatchLevel = typeof MATCH_LEVELS[number]["value"];

export function getMatchLevelLabel(value: string): string {
  return MATCH_LEVELS.find(m => m.value === value)?.label || value;
}

// Color coding by prestige level
export function getMatchLevelColor(value: string): string {
  if (value === "INTERNATIONAL") return "bg-[#F5C842]/20 text-[#F5C842]";
  if (value === "NATIONAL") return "bg-[#FF6B1A]/20 text-[#FF6B1A]";
  if (value === "STATE") return "bg-[#22C55E]/20 text-[#22C55E]";
  if (value === "DIVISION_1" || value === "DIVISION_2") return "bg-[#378ADD]/20 text-[#378ADD]";
  if (value === "DIVISION_3" || value === "DIVISION_4" || value === "DIVISION_5") return "bg-purple-500/20 text-purple-400";
  return "bg-[#8B949E]/20 text-[#8B949E]";
}