"use client";

import { useState, useRef } from "react";
import { Loader2, Plus, Zap, AlertCircle, Camera, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { addPlayerStat } from "@/app/actions/player";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import FileUpload from "@/components/ui/FileUpload";
import { MATCH_LEVELS } from "@/lib/matchLevels";

interface StatFormProps {
  onSuccess: () => void;
  playerName: string;
  targetUserId?: string;
}

export default function StatForm({ onSuccess, playerName, targetUserId }: StatFormProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  
  // Base fields
    // Base fields
  const [matchType, setMatchType] = useState<string>("T20");
  const [matchLevel, setMatchLevel] = useState<string>("CLUB");
  const [opponent, setOpponent] = useState("");
  const [venue, setVenue] = useState("");
  const [date, setDate] = useState("");
  const [rolePlayed, setRolePlayed] = useState("BATTING");

  // Single innings stats
  const [runsScored, setRunsScored] = useState<number | "">("");
  const [ballsFaced, setBallsFaced] = useState<number | "">("");
  const [fours, setFours] = useState<number | "">("");
  const [sixes, setSixes] = useState<number | "">("");
  const [dismissal, setDismissal] = useState("Not Out");
  const [battingPos, setBattingPos] = useState<number | "">("");

  const [oversBowled, setOversBowled] = useState<number | "">("");
  const [maidens, setMaidens] = useState<number | "">("");
  const [runsConceded, setRunsConceded] = useState<number | "">("");
  const [wickets, setWickets] = useState<number | "">("");
  const [dots, setDots] = useState<number | "">("");
  const [wides, setWides] = useState<number | "">("");
  const [noBalls, setNoBalls] = useState<number | "">("");

  const [catches, setCatches] = useState<number | "">("");
  const [stumpings, setStumpings] = useState<number | "">("");

  // Multi-day stats
  const [activeTab, setActiveTab] = useState<1 | 2>(1);
  
  const [innings1Runs, setInnings1Runs] = useState<number | "">("");
  const [innings1Balls, setInnings1Balls] = useState<number | "">("");
  const [innings1Fours, setInnings1Fours] = useState<number | "">("");
  const [innings1Sixes, setInnings1Sixes] = useState<number | "">("");
  const [innings1Dismissal, setInnings1Dismissal] = useState("Not Out");
  
  const [innings2Runs, setInnings2Runs] = useState<number | "">("");
  const [innings2Balls, setInnings2Balls] = useState<number | "">("");
  const [innings2Fours, setInnings2Fours] = useState<number | "">("");
  const [innings2Sixes, setInnings2Sixes] = useState<number | "">("");
  const [innings2Dismissal, setInnings2Dismissal] = useState("Not Out");

  const [innings1Overs, setInnings1Overs] = useState<number | "">("");
  const [innings1Maidens, setInnings1Maidens] = useState<number | "">("");
  const [innings1RC, setInnings1RC] = useState<number | "">("");
  const [innings1Wickets, setInnings1Wickets] = useState<number | "">("");
  const [innings1Dots, setInnings1Dots] = useState<number | "">("");
  const [innings1Wides, setInnings1Wides] = useState<number | "">("");
  const [innings1NoBalls, setInnings1NoBalls] = useState<number | "">("");

  const [innings2Overs, setInnings2Overs] = useState<number | "">("");
  const [innings2Maidens, setInnings2Maidens] = useState<number | "">("");
  const [innings2RC, setInnings2RC] = useState<number | "">("");
  const [innings2Wickets, setInnings2Wickets] = useState<number | "">("");
  const [innings2Dots, setInnings2Dots] = useState<number | "">("");
  const [innings2Wides, setInnings2Wides] = useState<number | "">("");
  const [innings2NoBalls, setInnings2NoBalls] = useState<number | "">("");

  // Scorecard
  const [scorecardFiles, setScorecardFiles] = useState<File[]>([]);
  const [scorecardPreviews, setScorecardPreviews] = useState<string[]>([]);
  const [verificationError, setVerificationError] = useState<string | null>(null);

  const handleScorecardFilesSelect = (files: FileList) => {
    const newFiles = Array.from(files).slice(0, 5 - scorecardFiles.length); // max 5 images total
    const newPreviews = newFiles.map(f => URL.createObjectURL(f));
    setScorecardFiles(prev => [...prev, ...newFiles]);
    setScorecardPreviews(prev => [...prev, ...newPreviews]);
  };

  const removeScorecardImage = (index: number) => {
    setScorecardFiles(prev => prev.filter((_, i) => i !== index));
    setScorecardPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadAllScorecards = async (): Promise<string[]> => {
    const urls: string[] = [];
    for (const file of scorecardFiles) {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "trovr/scorecards");
      formData.append("resourceType", "image");
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      urls.push(data.url);
    }
    return urls;
  };

  const isMultiDay = matchType === "MULTI_DAY";
  const showBatting = ["BATTING", "BOTH", "WICKETKEEPER_BATTING"].includes(rolePlayed);
  const showBowling = ["BOWLING", "BOTH"].includes(rolePlayed);
  const showKeeper = rolePlayed === "WICKETKEEPER_BATTING";

    const buildFormData = () => {
    return {
      matchType, matchLevel, opponent, venue, date, rolePlayed,
      runsScored: isMultiDay ? undefined : (runsScored === "" ? undefined : runsScored),
      ballsFaced: isMultiDay ? undefined : (ballsFaced === "" ? undefined : ballsFaced),
      fours: isMultiDay ? undefined : (fours === "" ? undefined : fours),
      sixes: isMultiDay ? undefined : (sixes === "" ? undefined : sixes),
      dismissal: isMultiDay ? undefined : dismissal,
      battingPos: isMultiDay ? undefined : (battingPos === "" ? undefined : battingPos),
      
      oversBowled: isMultiDay ? undefined : (oversBowled === "" ? undefined : oversBowled),
      maidens: isMultiDay ? undefined : (maidens === "" ? undefined : maidens),
      runsConceded: isMultiDay ? undefined : (runsConceded === "" ? undefined : runsConceded),
      wickets: isMultiDay ? undefined : (wickets === "" ? undefined : wickets),
      dots: isMultiDay ? undefined : (dots === "" ? undefined : dots),
      wides: isMultiDay ? undefined : (wides === "" ? undefined : wides),
      noBalls: isMultiDay ? undefined : (noBalls === "" ? undefined : noBalls),
      
      catches: catches === "" ? undefined : catches,
      stumpings: stumpings === "" ? undefined : stumpings,

      innings1Runs: innings1Runs === "" ? undefined : innings1Runs,
      innings1Balls: innings1Balls === "" ? undefined : innings1Balls,
      innings1Fours: innings1Fours === "" ? undefined : innings1Fours,
      innings1Sixes: innings1Sixes === "" ? undefined : innings1Sixes,
      innings1Dismissal,
      innings2Runs: innings2Runs === "" ? undefined : innings2Runs,
      innings2Balls: innings2Balls === "" ? undefined : innings2Balls,
      innings2Fours: innings2Fours === "" ? undefined : innings2Fours,
      innings2Sixes: innings2Sixes === "" ? undefined : innings2Sixes,
      innings2Dismissal,
      
      innings1Overs: innings1Overs === "" ? undefined : innings1Overs,
      innings1Maidens: innings1Maidens === "" ? undefined : innings1Maidens,
      innings1RC: innings1RC === "" ? undefined : innings1RC,
      innings1Wickets: innings1Wickets === "" ? undefined : innings1Wickets,
      innings1Dots: innings1Dots === "" ? undefined : innings1Dots,
      innings1Wides: innings1Wides === "" ? undefined : innings1Wides,
      innings1NoBalls: innings1NoBalls === "" ? undefined : innings1NoBalls,
      
      innings2Overs: innings2Overs === "" ? undefined : innings2Overs,
      innings2Maidens: innings2Maidens === "" ? undefined : innings2Maidens,
      innings2RC: innings2RC === "" ? undefined : innings2RC,
      innings2Wickets: innings2Wickets === "" ? undefined : innings2Wickets,
      innings2Dots: innings2Dots === "" ? undefined : innings2Dots,
      innings2Wides: innings2Wides === "" ? undefined : innings2Wides,
      innings2NoBalls: innings2NoBalls === "" ? undefined : innings2NoBalls,
    };
  };

  function validateCricketStats(data: any): string[] {
    const errors: string[] = [];
    const format = data.matchType;
    
    const checkOvers = (overs: number | undefined, prefix: string) => {
      if (overs !== undefined && overs !== null) {
        const balls = Math.round((overs % 1) * 10);
        if (balls > 5) {
          errors.push(`Invalid overs ${prefix}: ${overs}. Cricket uses 6-ball overs. Use notation like 4.3, not 4.6.`);
        }
        const maxOvers: Record<string, number> = { T20: 4, ONE_DAY: 10, MULTI_DAY: 999 };
        if (maxOvers[format] && overs > maxOvers[format]) {
          errors.push(`In ${format} cricket, a bowler cannot bowl more than ${maxOvers[format]} overs ${prefix}. You entered ${overs}.`);
        }
      }
    };
    
    const checkWickets = (wkts: number | undefined, prefix: string) => {
      if (wkts !== undefined && wkts > 10) errors.push(`Cannot take more than 10 wickets ${prefix}.`);
    };

    const checkBatting = (runs: number | undefined, balls: number | undefined, fours: number | undefined, sixes: number | undefined, prefix: string) => {
      if (runs !== undefined && runs < 0) errors.push(`Runs scored ${prefix} cannot be negative.`);
      if (runs !== undefined && balls !== undefined && runs > balls * 6) {
        errors.push(`Runs scored (${runs}) seem too high for balls faced (${balls}) ${prefix}.`);
      }
      if (fours !== undefined && sixes !== undefined && balls !== undefined && (fours + sixes > balls)) {
        errors.push(`Boundaries (4s+6s) cannot exceed balls faced ${prefix}.`);
      }
    };

    if (!data.opponent || !data.venue || !data.date) {
      errors.push("Match details (Opponent, Venue, Date) are required.");
    }

    if (isMultiDay) {
      checkOvers(data.innings1Overs, "in 1st Innings");
      checkOvers(data.innings2Overs, "in 2nd Innings");
      checkWickets(data.innings1Wickets, "in 1st Innings");
      checkWickets(data.innings2Wickets, "in 2nd Innings");
      checkBatting(data.innings1Runs, data.innings1Balls, data.innings1Fours, data.innings1Sixes, "in 1st Innings");
      checkBatting(data.innings2Runs, data.innings2Balls, data.innings2Fours, data.innings2Sixes, "in 2nd Innings");
    } else {
      checkOvers(data.oversBowled, "");
      checkWickets(data.wickets, "");
      checkBatting(data.runsScored, data.ballsFaced, data.fours, data.sixes, "");
      
      if (data.runsConceded !== undefined && data.oversBowled !== undefined && data.oversBowled > 0) {
        const totalBalls = Math.floor(data.oversBowled) * 6 + Math.round((data.oversBowled % 1) * 10);
        if (data.runsConceded > totalBalls * 6) {
          errors.push("Runs conceded seem too high for the overs bowled.");
        }
      }
    }
    return errors;
  }

  const handleValidate = () => {
    const data = buildFormData();
    const errors = validateCricketStats(data);
    setValidationErrors(errors);
    if (errors.length === 0) {
      setStep(2);
    }
  };

  const handleVerifyAndSave = async () => {
    if (scorecardFiles.length === 0) {
      setVerificationError("Please upload at least one scorecard photo.");
      return;
    }

    setIsSubmitting(true);
    setVerificationError(null);
    try {
      const stats = buildFormData();
      const imageUrls = await uploadAllScorecards();

      const verifyRes = await fetch("/api/ai/verify-scorecard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scorecardUrls: imageUrls, playerName, stats })
      });
      const verifyData = await verifyRes.json();

      if (!verifyData.verified) {
        setVerificationError(verifyData.reason || "Scorecard verification failed.");
        setIsSubmitting(false);
        return;
      }

            const finalData = { ...stats, scorecardUrl: imageUrls[0], scorecardUrls: imageUrls.join(","), scorecardVerified: true, targetUserId };
      const result = await addPlayerStat(finalData);

      if (result?.upgradeRequired) {
        setVerificationError(result.error || "Upgrade to Pro to log more matches.");
        setIsSubmitting(false);
        return;
      }

      if (result?.error) {
        setVerificationError(result.error);
        setIsSubmitting(false);
        return;
      }

      toast.success("Match verified & saved successfully!");
      onSuccess();
    } catch (e: any) {
      setVerificationError(e.message || "An error occurred during verification.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentBattingRuns = isMultiDay ? (activeTab === 1 ? innings1Runs : innings2Runs) : runsScored;
  const currentBattingBalls = isMultiDay ? (activeTab === 1 ? innings1Balls : innings2Balls) : ballsFaced;
  const strikeRate = (typeof currentBattingRuns === "number" && typeof currentBattingBalls === "number" && currentBattingBalls > 0)
    ? ((currentBattingRuns / currentBattingBalls) * 100).toFixed(1) : "-";

  const currentBowlingOvers = isMultiDay ? (activeTab === 1 ? innings1Overs : innings2Overs) : oversBowled;
  const currentBowlingRC = isMultiDay ? (activeTab === 1 ? innings1RC : innings2RC) : runsConceded;
  const economy = (typeof currentBowlingRC === "number" && typeof currentBowlingOvers === "number" && currentBowlingOvers > 0)
    ? (currentBowlingRC / (Math.floor(currentBowlingOvers) + (currentBowlingOvers % 1) / 0.6)).toFixed(2) : "-";

  if (step === 2) {
    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#FF6B1A]/20 flex items-center justify-center text-[#FF6B1A]">
            <Camera className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Upload Scorecard (Required)</h3>
            <p className="text-sm text-[#8B949E]">To ensure data integrity, please upload a photo of the official scorecard or match report.</p>
          </div>
        </div>

        <Card className="bg-[#152018] border-[#1E3320]">
          <CardContent className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
              {scorecardPreviews.map((preview, idx) => (
                <div key={idx} className="relative aspect-[3/4]">
                  <img src={preview} alt={`Scorecard ${idx + 1}`} className="w-full h-full object-cover rounded-xl border border-[#1E3320]" />
                  <button
                    onClick={() => removeScorecardImage(idx)}
                    className="absolute top-1.5 right-1.5 bg-black/70 rounded-full p-1.5 hover:bg-black"
                  >
                    <X className="w-3 h-3 text-white" />
                  </button>
                </div>
              ))}
              {scorecardFiles.length < 5 && (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="aspect-[3/4] border-2 border-dashed border-[#1E3320] rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-[#FF6B1A]/50 hover:bg-[#FF6B1A]/5 transition-all"
                >
                  <Camera className="w-6 h-6 text-[#8B949E] mb-1" />
                  <p className="text-white text-xs font-medium">Add Photo</p>
                  <p className="text-[10px] text-[#8B949E]">{scorecardFiles.length}/5</p>
                </div>
              )}
            </div>
            <p className="text-xs text-[#8B949E]">Upload up to 5 photos if your scorecard spans multiple pages or innings.</p>
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept="image/*"
              multiple
              onChange={(e) => e.target.files && handleScorecardFilesSelect(e.target.files)}
            />
          </CardContent>
        </Card>

        {verificationError && (
          <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex gap-3 text-red-400">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p className="text-sm">{verificationError}</p>
          </div>
        )}

        <div className="flex gap-3">
          <Button type="button" variant="outline" onClick={() => setStep(1)} disabled={isSubmitting} className="flex-1">Back to Edit</Button>
          <Button onClick={handleVerifyAndSave} disabled={isSubmitting || scorecardFiles.length === 0} className="flex-1 bg-[#22C55E] hover:bg-[#22C55E]/90 text-white font-bold text-lg h-12">
            {isSubmitting ? <><Loader2 className="w-5 h-5 animate-spin mr-2" /> Verifying with AI...</> : <><Zap className="w-5 h-5 mr-2" /> Verify & Save</>}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {validationErrors.length > 0 && (
        <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex flex-col gap-2 text-red-400">
          <div className="flex items-center gap-2 font-bold"><AlertCircle className="w-5 h-5" /> Please fix these errors:</div>
          <ul className="list-disc pl-5 text-sm space-y-1">
            {validationErrors.map((e, i) => <li key={i}>{e}</li>)}
          </ul>
        </div>
      )}

      {/* Match Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#152018] p-4 rounded-xl border border-[#1E3320]">
                <div>
          <Label className="text-[#8B949E]">Match Format</Label>
          <Select value={matchType} onValueChange={v => { if (v) setMatchType(v); }}>
            <SelectTrigger className="bg-[#0D1F0F] border-[#1E3320]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="T20">T20 / Short Form</SelectItem>
              <SelectItem value="ONE_DAY">One Day (50 Over)</SelectItem>
              <SelectItem value="MULTI_DAY">Multi Day / Test</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-[#8B949E]">Match Level</Label>
          <Select value={matchLevel} onValueChange={v => { if (v) setMatchLevel(v); }}>
            <SelectTrigger className="bg-[#0D1F0F] border-[#1E3320]"><SelectValue /></SelectTrigger>
            <SelectContent>
              {MATCH_LEVELS.map(level => (
                <SelectItem key={level.value} value={level.value}>
                  {level.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-[#8B949E]">Role Played</Label>
          <Select value={rolePlayed} onValueChange={v => { if (v) setRolePlayed(v); }}>
            <SelectTrigger className="bg-[#0D1F0F] border-[#1E3320]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="BATTING">Batting</SelectItem>
              <SelectItem value="BOWLING">Bowling</SelectItem>
              <SelectItem value="BOTH">Both (All-Rounder)</SelectItem>
              <SelectItem value="WICKETKEEPER_BATTING">Wicketkeeper-Batting</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-[#8B949E]">Opponent</Label>
          <Input value={opponent} onChange={e => setOpponent(e.target.value)} className="bg-[#0D1F0F] border-[#1E3320]" placeholder="e.g. Royal CC" />
        </div>
        <div>
          <Label className="text-[#8B949E]">Venue</Label>
          <Input value={venue} onChange={e => setVenue(e.target.value)} className="bg-[#0D1F0F] border-[#1E3320]" placeholder="e.g. Gymkhana Ground" />
        </div>
        <div className="md:col-span-2">
          <Label className="text-[#8B949E]">Date</Label>
          <Input type="date" value={date} onChange={e => setDate(e.target.value)} className="bg-[#0D1F0F] border-[#1E3320] [color-scheme:dark]" />
        </div>
      </div>

      {isMultiDay && (showBatting || showBowling) && (
        <div className="flex border-b border-[#1E3320]">
          <button type="button" onClick={() => setActiveTab(1)} className={`flex-1 py-3 font-semibold text-sm transition-colors ${activeTab === 1 ? "border-b-2 border-[#FF6B1A] text-[#FF6B1A]" : "text-[#8B949E] hover:text-white"}`}>1st Innings</button>
          <button type="button" onClick={() => setActiveTab(2)} className={`flex-1 py-3 font-semibold text-sm transition-colors ${activeTab === 2 ? "border-b-2 border-[#FF6B1A] text-[#FF6B1A]" : "text-[#8B949E] hover:text-white"}`}>2nd Innings</button>
        </div>
      )}

      {showBatting && (
        <Card className="bg-[#152018] border-[#1E3320]">
          <CardContent className="p-4 space-y-4">
            <div className="flex justify-between items-center"><h3 className="font-bold text-[#FF6B1A]">Batting Stats</h3><div className="text-sm font-mono bg-[#FF6B1A]/10 text-[#FF6B1A] px-2 py-1 rounded">SR: {strikeRate}</div></div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <Label>Runs Scored</Label>
                <Input type="number" value={isMultiDay ? (activeTab===1 ? innings1Runs : innings2Runs) : runsScored} onChange={e => isMultiDay ? (activeTab===1 ? setInnings1Runs(e.target.value===""?"":Number(e.target.value)) : setInnings2Runs(e.target.value===""?"":Number(e.target.value))) : setRunsScored(e.target.value===""?"":Number(e.target.value))} className="bg-[#0D1F0F] border-[#1E3320]" />
              </div>
              <div>
                <Label>Balls Faced</Label>
                <Input type="number" value={isMultiDay ? (activeTab===1 ? innings1Balls : innings2Balls) : ballsFaced} onChange={e => isMultiDay ? (activeTab===1 ? setInnings1Balls(e.target.value===""?"":Number(e.target.value)) : setInnings2Balls(e.target.value===""?"":Number(e.target.value))) : setBallsFaced(e.target.value===""?"":Number(e.target.value))} className="bg-[#0D1F0F] border-[#1E3320]" />
              </div>
              <div>
                <Label>Fours (4s)</Label>
                <Input type="number" value={isMultiDay ? (activeTab===1 ? innings1Fours : innings2Fours) : fours} onChange={e => isMultiDay ? (activeTab===1 ? setInnings1Fours(e.target.value===""?"":Number(e.target.value)) : setInnings2Fours(e.target.value===""?"":Number(e.target.value))) : setFours(e.target.value===""?"":Number(e.target.value))} className="bg-[#0D1F0F] border-[#1E3320]" />
              </div>
              <div>
                <Label>Sixes (6s)</Label>
                <Input type="number" value={isMultiDay ? (activeTab===1 ? innings1Sixes : innings2Sixes) : sixes} onChange={e => isMultiDay ? (activeTab===1 ? setInnings1Sixes(e.target.value===""?"":Number(e.target.value)) : setInnings2Sixes(e.target.value===""?"":Number(e.target.value))) : setSixes(e.target.value===""?"":Number(e.target.value))} className="bg-[#0D1F0F] border-[#1E3320]" />
              </div>
              <div className="md:col-span-2">
                <Label>How Out (Dismissal)</Label>
                <Select value={isMultiDay ? (activeTab===1 ? innings1Dismissal : innings2Dismissal) : dismissal} onValueChange={v => { if (v) { isMultiDay ? (activeTab===1 ? setInnings1Dismissal(v) : setInnings2Dismissal(v)) : setDismissal(v); } }}>
                  <SelectTrigger className="bg-[#0D1F0F] border-[#1E3320]"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["Not Out", "Bowled", "Caught", "LBW", "Run Out", "Stumped", "Hit Wicket", "Retired Hurt"].map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              {!isMultiDay && (
                <div className="md:col-span-2">
                  <Label>Batting Position (1-11)</Label>
                  <Input type="number" value={battingPos} onChange={e => setBattingPos(e.target.value===""?"":Number(e.target.value))} className="bg-[#0D1F0F] border-[#1E3320]" />
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {showBowling && (
        <Card className="bg-[#152018] border-[#1E3320]">
          <CardContent className="p-4 space-y-4">
            <div className="flex justify-between items-center"><h3 className="font-bold text-[#22C55E]">Bowling Stats</h3><div className="text-sm font-mono bg-[#22C55E]/10 text-[#22C55E] px-2 py-1 rounded">Eco: {economy}</div></div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <Label>Overs <span className="text-[10px] text-muted-foreground">(e.g. 4.3)</span></Label>
                <Input type="number" step="0.1" value={isMultiDay ? (activeTab===1 ? innings1Overs : innings2Overs) : oversBowled} onChange={e => isMultiDay ? (activeTab===1 ? setInnings1Overs(e.target.value===""?"":Number(e.target.value)) : setInnings2Overs(e.target.value===""?"":Number(e.target.value))) : setOversBowled(e.target.value===""?"":Number(e.target.value))} className="bg-[#0D1F0F] border-[#1E3320]" />
              </div>
              <div>
                <Label>Maidens</Label>
                <Input type="number" value={isMultiDay ? (activeTab===1 ? innings1Maidens : innings2Maidens) : maidens} onChange={e => isMultiDay ? (activeTab===1 ? setInnings1Maidens(e.target.value===""?"":Number(e.target.value)) : setInnings2Maidens(e.target.value===""?"":Number(e.target.value))) : setMaidens(e.target.value===""?"":Number(e.target.value))} className="bg-[#0D1F0F] border-[#1E3320]" />
              </div>
              <div>
                <Label>Runs Conceded</Label>
                <Input type="number" value={isMultiDay ? (activeTab===1 ? innings1RC : innings2RC) : runsConceded} onChange={e => isMultiDay ? (activeTab===1 ? setInnings1RC(e.target.value===""?"":Number(e.target.value)) : setInnings2RC(e.target.value===""?"":Number(e.target.value))) : setRunsConceded(e.target.value===""?"":Number(e.target.value))} className="bg-[#0D1F0F] border-[#1E3320]" />
              </div>
              <div>
                <Label>Wickets (Max 10)</Label>
                <Input type="number" value={isMultiDay ? (activeTab===1 ? innings1Wickets : innings2Wickets) : wickets} onChange={e => isMultiDay ? (activeTab===1 ? setInnings1Wickets(e.target.value===""?"":Number(e.target.value)) : setInnings2Wickets(e.target.value===""?"":Number(e.target.value))) : setWickets(e.target.value===""?"":Number(e.target.value))} className="bg-[#0D1F0F] border-[#1E3320]" />
              </div>
              <div>
                <Label>Dots</Label>
                <Input type="number" value={isMultiDay ? (activeTab===1 ? innings1Dots : innings2Dots) : dots} onChange={e => isMultiDay ? (activeTab===1 ? setInnings1Dots(e.target.value===""?"":Number(e.target.value)) : setInnings2Dots(e.target.value===""?"":Number(e.target.value))) : setDots(e.target.value===""?"":Number(e.target.value))} className="bg-[#0D1F0F] border-[#1E3320]" />
              </div>
              <div>
                <Label>Wides</Label>
                <Input type="number" value={isMultiDay ? (activeTab===1 ? innings1Wides : innings2Wides) : wides} onChange={e => isMultiDay ? (activeTab===1 ? setInnings1Wides(e.target.value===""?"":Number(e.target.value)) : setInnings2Wides(e.target.value===""?"":Number(e.target.value))) : setWides(e.target.value===""?"":Number(e.target.value))} className="bg-[#0D1F0F] border-[#1E3320]" />
              </div>
              <div>
                <Label>No Balls</Label>
                <Input type="number" value={isMultiDay ? (activeTab===1 ? innings1NoBalls : innings2NoBalls) : noBalls} onChange={e => isMultiDay ? (activeTab===1 ? setInnings1NoBalls(e.target.value===""?"":Number(e.target.value)) : setInnings2NoBalls(e.target.value===""?"":Number(e.target.value))) : setNoBalls(e.target.value===""?"":Number(e.target.value))} className="bg-[#0D1F0F] border-[#1E3320]" />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {showKeeper && (
        <Card className="bg-[#152018] border-[#1E3320]">
          <CardContent className="p-4 space-y-4">
            <h3 className="font-bold text-[#F5C842]">Wicketkeeping Stats</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Catches</Label>
                <Input type="number" value={catches} onChange={e => setCatches(e.target.value===""?"":Number(e.target.value))} className="bg-[#0D1F0F] border-[#1E3320]" />
              </div>
              <div>
                <Label>Stumpings</Label>
                <Input type="number" value={stumpings} onChange={e => setStumpings(e.target.value===""?"":Number(e.target.value))} className="bg-[#0D1F0F] border-[#1E3320]" />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Button onClick={handleValidate} className="w-full bg-[#FF6B1A] hover:bg-[#FF6B1A]/90 text-white font-bold h-12 text-lg">Next Step: Verification</Button>
    </div>
  );
}
