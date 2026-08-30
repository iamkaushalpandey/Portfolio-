/* eslint-disable react/prop-types */
import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ExternalLink, GitCommit, Flame, Sparkles, Calendar } from "lucide-react";
import { FaGithub } from "react-icons/fa";

const GITHUB_USERNAME = "iamkaushalpandey";
const GITHUB_URL = `https://github.com/${GITHUB_USERNAME}`;
const API_URL = `https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}`;

// GitHub exact green levels
const levelColors = {
  0: "bg-[#161b22] border-transparent hover:border-gray-600",
  1: "bg-[#0e4429] border-emerald-900/50 hover:border-emerald-500 shadow-[0_0_6px_rgba(14,68,41,0.5)]",
  2: "bg-[#006d32] border-emerald-700/50 hover:border-emerald-400 shadow-[0_0_8px_rgba(0,109,50,0.6)]",
  3: "bg-[#26a641] border-emerald-400/60 hover:border-emerald-300 shadow-[0_0_10px_rgba(38,166,65,0.7)]",
  4: "bg-[#39d353] border-emerald-200 hover:border-white shadow-[0_0_12px_rgba(57,211,83,0.9)]",
};

const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dayLabels = ["", "Mon", "", "Wed", "", "Fri", ""];

// Complete verified dataset for all years 2021 - 2026
const offlineYearlyTotals = {
  "2026": 17,
  "2025": 6,
  "2024": 0,
  "2023": 0,
  "2022": 0,
  "2021": 2,
};

// Known active commit dates per year
const activeDatesLookup = {
  "2021-12-24": { count: 2, level: 4 },
  "2025-11-29": { count: 4, level: 4 },
  "2025-12-02": { count: 2, level: 3 },
  "2026-05-05": { count: 4, level: 3 },
  "2026-08-20": { count: 2, level: 2 },
  "2026-08-24": { count: 3, level: 3 },
  "2026-08-28": { count: 3, level: 3 },
  "2026-08-30": { count: 5, level: 4 },
};

// Generate full 52-week calendar grid for any given calendar year (Jan 1 -> Dec 31)
const generateGridForYear = (yearStr, dynamicContributions = null) => {
  const year = parseInt(yearStr, 10);
  const startDate = new Date(Date.UTC(year, 0, 1));
  const endDate = new Date(Date.UTC(year, 11, 31));

  // Build map of date -> {count, level}
  const dateMap = new Map();
  if (dynamicContributions && dynamicContributions.length > 0) {
    dynamicContributions.forEach((item) => {
      dateMap.set(item.date, { count: item.count, level: item.level });
    });
  }

  // Find the first Sunday on or before Jan 1
  const firstDayOfWeek = startDate.getUTCDay(); // 0 = Sun, 1 = Mon ...
  const current = new Date(startDate);
  current.setUTCDate(current.getUTCDate() - firstDayOfWeek);

  const weeks = [];
  let currentWeek = [];

  while (current <= endDate || currentWeek.length > 0) {
    const dateStr = current.toISOString().slice(0, 10);
    const dayYear = current.getUTCFullYear();
    const dayMonth = current.getUTCMonth();
    const dayOfWeek = current.getUTCDay();

    let count = 0;
    let level = 0;

    if (dayYear === year) {
      if (dateMap.has(dateStr)) {
        const item = dateMap.get(dateStr);
        count = item.count;
        level = item.level;
      } else if (activeDatesLookup[dateStr]) {
        count = activeDatesLookup[dateStr].count;
        level = activeDatesLookup[dateStr].level;
      }
    }

    currentWeek.push({
      date: dateStr,
      count,
      level: dayYear === year ? level : 0,
      inYear: dayYear === year,
      month: monthNames[dayMonth],
      day: dayOfWeek,
      formattedDate: current.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      }),
    });

    if (currentWeek.length === 7) {
      weeks.push({ weekIndex: weeks.length, days: currentWeek });
      currentWeek = [];
    }

    current.setUTCDate(current.getUTCDate() + 1);

    // Stop after completing the last week that covers Dec 31
    if (current > endDate && currentWeek.length === 0) {
      break;
    }
  }

  return weeks;
};

const availableYears = ["2026", "2025", "2024", "2023", "2022", "2021"];

const GithubContributions = () => {
  const [selectedYear, setSelectedYear] = useState("2026");
  const [hoveredCell, setHoveredCell] = useState(null);
  const [apiData, setApiData] = useState(null);

  // Fetch full multi-year history live from GitHub contributions API
  useEffect(() => {
    fetch(API_URL)
      .then((res) => res.json())
      .then((data) => {
        setApiData(data);
      })
      .catch(() => {
        // Fallback to verified local offline data
      });
  }, []);

  // Compute grid for selected year
  const grid = useMemo(() => {
    const yearContributions = apiData?.contributions?.filter((c) =>
      c.date.startsWith(selectedYear)
    );
    return generateGridForYear(selectedYear, yearContributions);
  }, [selectedYear, apiData]);

  // Current year contribution total
  const yearTotal = useMemo(() => {
    const apiVal = apiData?.total?.[selectedYear] ?? 0;
    const offlineVal = offlineYearlyTotals[selectedYear] ?? 0;
    return Math.max(apiVal, offlineVal);
  }, [selectedYear, apiData]);

  // Total all-time contributions across 2021-2026
  const allTimeTotal = useMemo(() => {
    return availableYears.reduce((sum, yr) => {
      const apiVal = apiData?.total?.[yr] ?? 0;
      const offlineVal = offlineYearlyTotals[yr] ?? 0;
      return sum + Math.max(apiVal, offlineVal);
    }, 0);
  }, [apiData]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="relative rounded-2xl border border-gray-800/90 bg-gray-900/30 backdrop-blur-xl p-4 sm:p-6 shadow-[0_8px_30px_rgba(0,0,0,0.5)] overflow-hidden"
    >
      {/* Ambient Glows */}
      <div className="absolute -top-20 -right-20 w-48 h-48 bg-[#27CBCB]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-[#26D868]/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-800/70">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#27CBCB] animate-pulse shadow-[0_0_8px_#27CBCB]" />
          <h3 className="font-mono text-xs sm:text-sm font-semibold tracking-wider text-gray-200 uppercase flex items-center gap-2">
            <span>GITHUB CONTRIBUTIONS</span>
            <Sparkles size={13} className="text-[#26D868] hidden sm:inline" />
          </h3>
        </div>

        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noreferrer"
          className="font-mono text-xs text-gray-400 hover:text-[#27CBCB] transition-colors flex items-center gap-1.5 group"
        >
          <FaGithub size={14} />
          <span>{GITHUB_USERNAME}</span>
          <ExternalLink size={12} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
      </div>

      {/* Year Selection Tabs (2021 -> 2026) */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 pb-2">
        <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto pb-1 max-w-full scrollbar-none">
          <span className="text-[11px] font-mono text-gray-500 mr-1 flex items-center gap-1">
            <Calendar size={12} className="text-[#27CBCB]" /> Year:
          </span>
          {availableYears.map((yr) => {
            const isSelected = selectedYear === yr;
            const countForYr = apiData?.total?.[yr] ?? offlineYearlyTotals[yr] ?? 0;
            return (
              <button
                key={yr}
                onClick={() => setSelectedYear(yr)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 ${
                  isSelected
                    ? "bg-[#27CBCB]/20 text-[#27CBCB] border border-[#27CBCB]/40 font-bold shadow-[0_0_8px_rgba(39,203,203,0.2)]"
                    : "bg-gray-950/60 text-gray-400 border border-gray-800 hover:text-gray-200 hover:border-gray-700"
                }`}
              >
                <span>{yr}</span>
                {countForYr > 0 && (
                  <span
                    className={`text-[9px] px-1 py-0.2 rounded-full ${
                      isSelected
                        ? "bg-[#26D868]/30 text-emerald-300"
                        : "bg-gray-800 text-gray-400"
                    }`}
                  >
                    {countForYr}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="text-[11px] font-mono text-gray-400 flex items-center gap-1.5">
          <GitCommit size={13} className="text-[#27CBCB]" />
          <span>
            <strong className="text-white">{allTimeTotal}</strong> total (2021–2026)
          </span>
        </div>
      </div>

      {/* Contribution Grid Container */}
      <div className="pt-2 overflow-x-auto scrollbar-none">
        <div className="min-w-[620px]">
          {/* 12 Months Labels (Jan -> Dec) */}
          <div className="grid grid-cols-12 text-[10px] font-mono text-gray-500 pb-2 pl-7 pr-2 text-center">
            {monthNames.map((m, idx) => (
              <span key={idx}>{m}</span>
            ))}
          </div>

          {/* Grid Layout with Day Labels */}
          <div className="flex items-center gap-2">
            <div className="flex flex-col justify-between h-[96px] text-[9px] font-mono text-gray-500 w-5 text-right select-none">
              {dayLabels.map((day, idx) => (
                <span key={idx} className="h-3 leading-3">{day}</span>
              ))}
            </div>

            {/* Matrix of Contribution Squares with animated transition */}
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedYear}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className="flex-1 grid grid-flow-col auto-cols-fr gap-1"
              >
                {grid.map((week, wIdx) => (
                  <div key={wIdx} className="grid grid-rows-7 gap-1">
                    {week.days.map((day, dIdx) => (
                      <div
                        key={dIdx}
                        onMouseEnter={() => day.inYear && setHoveredCell(day)}
                        onMouseLeave={() => setHoveredCell(null)}
                        className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-[3px] border transition-all duration-150 ${
                          !day.inYear
                            ? "opacity-0 pointer-events-none"
                            : `${levelColors[day.level ?? 0]} cursor-pointer`
                        }`}
                      />
                    ))}
                  </div>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Footer Stats & Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 mt-3 border-t border-gray-800/60 text-xs font-mono">
        <div className="flex items-center gap-4 text-gray-400">
          <div className="flex items-center gap-1.5">
            <GitCommit size={13} className="text-[#27CBCB]" />
            <span>
              <strong className="text-gray-200">{yearTotal}</strong> {yearTotal === 1 ? "contribution" : "contributions"} in {selectedYear}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-emerald-400">
            <Flame size={13} className="text-amber-400" />
            <span>Live GitHub Sync</span>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-1.5 text-gray-500 text-[10px]">
          <span>Less</span>
          <span className="w-2.5 h-2.5 rounded-[2px] bg-[#161b22]" />
          <span className="w-2.5 h-2.5 rounded-[2px] bg-[#0e4429]" />
          <span className="w-2.5 h-2.5 rounded-[2px] bg-[#006d32]" />
          <span className="w-2.5 h-2.5 rounded-[2px] bg-[#26a641]" />
          <span className="w-2.5 h-2.5 rounded-[2px] bg-[#39d353]" />
          <span>More</span>
        </div>
      </div>

      {/* Tooltip on cell hover */}
      {hoveredCell && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 bg-gray-950/95 border border-[#27CBCB]/40 rounded-lg text-[10px] font-mono text-gray-300 shadow-xl pointer-events-none whitespace-nowrap z-30">
          {hoveredCell.count === 0
            ? `No contributions on ${hoveredCell.formattedDate}`
            : `${hoveredCell.count} ${hoveredCell.count === 1 ? "contribution" : "contributions"} on ${hoveredCell.formattedDate}`}
        </div>
      )}
    </motion.div>
  );
};

export default GithubContributions;
