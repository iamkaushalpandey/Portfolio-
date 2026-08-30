/* eslint-disable react/prop-types */
import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { ExternalLink, Flame, CheckCircle2, Award, Zap, Code2 } from "lucide-react";
import { SiLeetcode } from "react-icons/si";

const LEETCODE_USERNAME = "kaushal_kex";
const LEETCODE_URL = `https://leetcode.com/u/${LEETCODE_USERNAME}/`;

// ─── Exact stats from kaushal_kex LeetCode profile ───────────────────────────
// Solved: 5 (3 Easy · 1 Med · 1 Hard)   |  Submissions (past 1yr): 12
// Total active days: 4                   |  Max streak: 1
// ─────────────────────────────────────────────────────────────────────────────

// Heatmap: 52 weeks × 7 days (Sep → Aug)
// Only 4 active days — all concentrated in Jun, Jul, Aug
// Reconstructed from profile screenshot
const generateLeetCodeGrid = () => {
  const months = [
    { name: "Sep", weeks: 4 },
    { name: "Oct", weeks: 4 },
    { name: "Nov", weeks: 4 },
    { name: "Dec", weeks: 4 },
    { name: "Jan", weeks: 4 },
    { name: "Feb", weeks: 4 },
    { name: "Mar", weeks: 4 },
    { name: "Apr", weeks: 4 },
    { name: "May", weeks: 4 },
    { name: "Jun", weeks: 4 },
    { name: "Jul", weeks: 4 },
    { name: "Aug", weeks: 4 },
  ];

  // Active days from screenshot (mIdx = month index 0-11, w = week 0-3, d = day 0-6)
  const activeDays = new Set([
    "9-3-1",  // Jun: week 4, Mon  → 1 submission (light green)
    "10-1-3", // Jul: week 2, Wed  → 1 submission (light green)
    "11-2-5", // Aug: week 3, Fri  → 2 submissions (medium green)
    "11-3-2", // Aug: week 4, Wed  → 1 submission (light green)
  ]);

  const activeCounts = {
    "9-3-1":  { count: 1, level: 1 },
    "10-1-3": { count: 1, level: 1 },
    "11-2-5": { count: 2, level: 2 },
    "11-3-2": { count: 1, level: 1 },
  };

  const grid = [];
  let weekIndex = 0;

  months.forEach((month, mIdx) => {
    for (let w = 0; w < month.weeks; w++) {
      const days = [];
      for (let d = 0; d < 7; d++) {
        const key = `${mIdx}-${w}-${d}`;
        const active = activeCounts[key];
        days.push({
          count: active?.count ?? 0,
          level: active?.level ?? 0,
          month: month.name,
          day: d,
        });
      }
      grid.push({ weekNum: weekIndex++, month: month.name, days });
    }
  });

  return grid;
};

// LeetCode green active levels
const leetCodeColors = {
  0: "bg-[#282828] border-transparent hover:border-gray-600",
  1: "bg-[#0e4429] border-emerald-900/50 hover:border-emerald-500 shadow-[0_0_6px_rgba(14,68,41,0.5)]",
  2: "bg-[#006d32] border-emerald-700/50 hover:border-emerald-400 shadow-[0_0_8px_rgba(0,109,50,0.6)]",
  3: "bg-[#26a641] border-emerald-400/60 hover:border-emerald-300 shadow-[0_0_10px_rgba(38,166,65,0.7)]",
  4: "bg-[#39d353] border-emerald-200 hover:border-white shadow-[0_0_12px_rgba(57,211,83,0.9)]",
};

const LeetCodeActivity = () => {
  const [hoveredCell, setHoveredCell] = useState(null);
  const weeks = useMemo(() => generateLeetCodeGrid(), []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="relative rounded-2xl border border-gray-800/90 bg-gray-900/30 backdrop-blur-xl p-4 sm:p-6 shadow-[0_8px_30px_rgba(0,0,0,0.5)] overflow-hidden"
    >
      {/* Ambient Glow */}
      <div className="absolute -top-20 -right-20 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-[#26D868]/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-800/70">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FFA116] animate-pulse shadow-[0_0_8px_#FFA116]" />
          <h3 className="font-mono text-xs sm:text-sm font-semibold tracking-wider text-gray-200 uppercase flex items-center gap-2">
            <span>LEETCODE ACTIVITY</span>
            <SiLeetcode className="text-[#FFA116] text-base" />
          </h3>
        </div>
        <a
          href={LEETCODE_URL}
          target="_blank"
          rel="noreferrer"
          className="font-mono text-xs text-gray-400 hover:text-[#FFA116] transition-colors flex items-center gap-1.5 group"
        >
          <SiLeetcode className="text-[#FFA116]" size={14} />
          <span>{LEETCODE_USERNAME}</span>
          <ExternalLink size={12} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
      </div>

      {/* Stats — exact from profile screenshot */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 border-b border-gray-800/60 font-mono">

        {/* Solved */}
        <div className="p-3 rounded-xl bg-gray-950/60 border border-gray-800/80">
          <p className="text-[10px] text-gray-500 uppercase flex items-center gap-1">
            <CheckCircle2 size={10} className="text-[#FFA116]" /> Solved
          </p>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-xl font-bold text-white">5</span>
            <span className="text-[10px] text-gray-500">/ 4041</span>
          </div>
          <p className="text-[9px] text-[#27CBCB] mt-0.5">3 Easy · 1 Med · 1 Hard</p>
        </div>

        {/* Submissions */}
        <div className="p-3 rounded-xl bg-gray-950/60 border border-gray-800/80">
          <p className="text-[10px] text-gray-500 uppercase flex items-center gap-1">
            <Zap size={10} className="text-emerald-400" /> Submissions
          </p>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-xl font-bold text-emerald-400">12</span>
          </div>
          <p className="text-[9px] text-gray-400 mt-0.5">Past one year</p>
        </div>

        {/* Streak */}
        <div className="p-3 rounded-xl bg-gray-950/60 border border-gray-800/80">
          <p className="text-[10px] text-gray-500 uppercase flex items-center gap-1">
            <Flame size={10} className="text-[#FFA116]" /> Max Streak
          </p>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-xl font-bold text-[#FFA116] flex items-center gap-1">
              1 <Flame size={14} className="text-[#FFA116]" />
            </span>
          </div>
          <p className="text-[9px] text-emerald-400 mt-0.5">4 Active Days</p>
        </div>

        {/* Language */}
        <div className="p-3 rounded-xl bg-gray-950/60 border border-gray-800/80">
          <p className="text-[10px] text-gray-500 uppercase flex items-center gap-1">
            <Award size={10} className="text-blue-400" /> Language
          </p>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-base font-bold text-blue-400">C++</span>
          </div>
          <p className="text-[9px] text-gray-400 mt-0.5">Primary DSA</p>
        </div>

      </div>

      {/* Heatmap Grid */}
      <div className="pt-4 overflow-x-auto scrollbar-none">
        <div className="min-w-[620px]">
          {/* Month labels */}
          <div className="grid grid-cols-12 text-[10px] font-mono text-gray-500 pb-2 px-1 text-center">
            {["Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"].map((m, idx) => (
              <span key={idx}>{m}</span>
            ))}
          </div>

          {/* Grid */}
          <div className="grid grid-flow-col auto-cols-fr gap-1">
            {weeks.map((week, wIdx) => (
              <div key={wIdx} className="grid grid-rows-7 gap-1">
                {week.days.map((day, dIdx) => (
                  <div
                    key={dIdx}
                    onMouseEnter={() => setHoveredCell({ ...day, week: wIdx + 1 })}
                    onMouseLeave={() => setHoveredCell(null)}
                    className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-[3px] border transition-all duration-150 cursor-pointer ${
                      leetCodeColors[day.level]
                    }`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 mt-2 border-t border-gray-800/60 text-xs font-mono text-gray-400">
        <div className="flex items-center gap-2 text-xs">
          <Code2 size={14} className="text-[#FFA116]" />
          <span>
            Recent AC:{" "}
            <strong className="text-gray-200">3 Easy</strong>,{" "}
            <strong className="text-gray-200">1 Medium</strong>,{" "}
            <strong className="text-gray-200">1 Hard</strong>
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-gray-500 text-[10px]">
          <span>Less</span>
          <span className="w-2.5 h-2.5 rounded-[2px] bg-[#282828]" />
          <span className="w-2.5 h-2.5 rounded-[2px] bg-[#0e4429]" />
          <span className="w-2.5 h-2.5 rounded-[2px] bg-[#006d32]" />
          <span className="w-2.5 h-2.5 rounded-[2px] bg-[#26a641]" />
          <span className="w-2.5 h-2.5 rounded-[2px] bg-[#39d353]" />
          <span>More</span>
        </div>
      </div>

      {/* Tooltip */}
      {hoveredCell && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 bg-gray-950/90 border border-[#FFA116]/40 rounded-lg text-[10px] font-mono text-gray-300 shadow-xl pointer-events-none">
          {hoveredCell.count === 0
            ? "No submissions"
            : `${hoveredCell.count} submission${hoveredCell.count > 1 ? "s" : ""} (${hoveredCell.month})`}
        </div>
      )}
    </motion.div>
  );
};

export default LeetCodeActivity;
