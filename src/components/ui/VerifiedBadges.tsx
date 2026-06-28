interface BadgeRowProps {
  isVerified?: boolean;          // verified by platform admin
  academyVerified?: boolean;     // verified by academy
  role?: string;
  coachVerified?: boolean;
}

export default function VerifiedBadges({ isVerified, academyVerified, role, coachVerified }: BadgeRowProps) {
  return (
    <div className="flex flex-wrap gap-1.5 mt-2">
      {isVerified && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#22C55E]/15 text-[#22C55E] text-[10px] font-bold border border-[#22C55E]/30">
          <svg className="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
          {role === "SCOUT" ? "Verified Recruiter" : role === "COACH" ? "Verified Coach" : "Verified Player"}
        </span>
      )}
      {academyVerified && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F5C842]/15 text-[#F5C842] text-[10px] font-bold border border-[#F5C842]/30">
          🏫 Academy Verified
        </span>
      )}
      {coachVerified && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#378ADD]/15 text-[#378ADD] text-[10px] font-bold border border-[#378ADD]/30">
          🎯 Coach Certified
        </span>
      )}
    </div>
  );
}
