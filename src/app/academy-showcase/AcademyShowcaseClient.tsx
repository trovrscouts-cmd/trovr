"use client";

import { useState } from "react";
import Link from "next/link";
import { MapPin, Users, UserCheck, Trophy, Search, Building2, ChevronRight } from "lucide-react";

const INDIAN_STATES = [
  "All States",
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh",
  "Delhi","Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand",
  "Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur",
  "Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan",
  "Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh",
  "Uttarakhand","West Bengal"
];

export default function AcademyShowcaseClient({ academies }: { academies: any[] }) {
  const [search, setSearch] = useState("");
  const [selectedState, setSelectedState] = useState("All States");

  const filtered = academies.filter(a => {
    const name = (a.profile?.organization || a.name || "").toLowerCase();
    const city = (a.profile?.city || "").toLowerCase();
    const state = a.profile?.state || "";
    const matchesSearch = name.includes(search.toLowerCase()) || city.includes(search.toLowerCase());
    const matchesState = selectedState === "All States" || state === selectedState;
    return matchesSearch && matchesState;
  });

  return (
    <div className="space-y-6">
      {/* Search and filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8B949E]" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search academies by name or city..."
            className="w-full pl-10 pr-4 py-3 bg-[#152018] border border-[#1E3320] rounded-xl text-white text-sm focus:outline-none focus:border-[#FF6B1A] transition-colors"
          />
        </div>
        <select
          value={selectedState}
          onChange={e => setSelectedState(e.target.value)}
          className="bg-[#152018] border border-[#1E3320] text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#FF6B1A]"
        >
          {INDIAN_STATES.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {/* Results count */}
      <p className="text-[#8B949E] text-sm">
        {filtered.length} {filtered.length === 1 ? "academy" : "academies"} found
        {selectedState !== "All States" ? ` in ${selectedState}` : ""}
      </p>

      {/* Academy grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 bg-[#152018] border border-dashed border-[#1E3320] rounded-2xl">
          <Building2 className="w-12 h-12 mx-auto mb-4 opacity-30 text-[#FF6B1A]" />
          <p className="text-white font-semibold">No academies found</p>
          <p className="text-[#8B949E] text-sm mt-1">Try a different search or state</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((academy, index) => {
            const profile = academy.profile;
            const hasRanking = academy.academyRanking !== null && academy.academyRanking !== undefined;

            return (
              <Link
                key={academy.id}
                href={`/academy-public/${academy.id}`}
                className="group bg-[#152018] border border-[#1E3320] rounded-2xl p-5 hover:border-[#FF6B1A]/50 transition-all hover:bg-[#FF6B1A]/5 flex flex-col gap-4"
              >
                {/* Header */}
                <div className="flex items-start gap-3">
                  <div className="w-14 h-14 rounded-xl bg-[#0D1F0F] overflow-hidden flex items-center justify-center flex-shrink-0">
                    {academy.image
                      ? <img src={academy.image} className="w-full h-full object-cover" alt="" />
                      : <Building2 className="w-7 h-7 text-[#8B949E]" />
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-white font-bold leading-tight truncate group-hover:text-[#FF6B1A] transition-colors">
                        {profile?.organization || academy.name}
                      </h3>
                      {index < 3 && (
                        <span className="flex-shrink-0 px-2 py-0.5 bg-[#F5C842]/20 text-[#F5C842] text-[10px] font-bold rounded-full">
                          #{index + 1}
                        </span>
                      )}
                    </div>
                    {(profile?.city || profile?.state) && (
                      <p className="text-[#8B949E] text-xs flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3" />
                        {[profile.city, profile.state].filter(Boolean).join(", ")}
                      </p>
                    )}
                  </div>
                </div>

                {/* Stats row */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-[#0D1F0F] rounded-lg p-2">
                    <p className="text-white font-bold text-lg">{academy.playerCount}</p>
                    <p className="text-[#8B949E] text-[10px]">Players</p>
                  </div>
                  <div className="bg-[#0D1F0F] rounded-lg p-2">
                    <p className="text-white font-bold text-lg">{academy.coachCount}</p>
                    <p className="text-[#8B949E] text-[10px]">Coaches</p>
                  </div>
                  <div className="bg-[#0D1F0F] rounded-lg p-2">
                    <p className={`font-bold text-lg ${hasRanking ? "text-[#FF6B1A]" : "text-[#8B949E]"}`}>
                      {hasRanking ? Math.round(academy.academyRanking) : "—"}
                    </p>
                    <p className="text-[#8B949E] text-[10px]">Score</p>
                  </div>
                </div>

                {/* Bio snippet */}
                {profile?.bio && (
                  <p className="text-[#8B949E] text-xs leading-relaxed line-clamp-2">
                    {profile.bio}
                  </p>
                )}

                {/* Badges */}
                <div className="flex items-center gap-2 flex-wrap">
                  {profile?.isVerified && (
                    <span className="px-2 py-0.5 bg-[#22C55E]/20 text-[#22C55E] text-[10px] font-bold rounded-full">
                      ✓ Verified
                    </span>
                  )}
                  {profile?.bcciAffiliated && (
                    <span className="px-2 py-0.5 bg-[#378ADD]/20 text-[#378ADD] text-[10px] font-bold rounded-full">
                      BCCI Affiliated
                    </span>
                  )}
                  {profile?.establishedYear && (
                    <span className="px-2 py-0.5 bg-[#8B949E]/20 text-[#8B949E] text-[10px] rounded-full">
                      Est. {profile.establishedYear}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between mt-auto pt-2 border-t border-[#1E3320]">
                  <span className="text-[#FF6B1A] text-xs font-medium">View Academy</span>
                  <ChevronRight className="w-4 h-4 text-[#FF6B1A] group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}