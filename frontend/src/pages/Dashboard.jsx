// // src/pages/Dashboard.jsx

// import React, { useState, useEffect, useMemo } from "react";
// import { useAuth } from "../hooks/useAuth";
// import { useAxios } from "../api/axios";
// import {
//   Users,
//   Folder,
//   FileText,
//   TrendingUp,
//   ArrowRight,
//   Activity,
//   Clock,
//   Sparkles,
//   ChevronRight,
//   BarChart3,
//   Zap,
// } from "lucide-react";
// import { getGreeting } from "../utils/getGreeting";
// import { useNavigate } from "react-router-dom";
// import { useBreadcrumb } from "../context/BreadcrumbContext";
// import { useAiChatApi } from "../api/aiChatApi";

// /* ─────────────────────────────────────────────
//    Performance detection hook (unchanged logic)
// ───────────────────────────────────────────── */
// const usePerformanceMode = () => {
//   const [performanceMode, setPerformanceMode] = useState("high");

//   useEffect(() => {
//     const checkPerformance = () => {
//       const prefersReducedMotion = window.matchMedia(
//         "(prefers-reduced-motion: reduce)",
//       ).matches;
//       const deviceMemory = navigator.deviceMemory || 4;
//       const cores = navigator.hardwareConcurrency || 4;
//       const isMobile =
//         /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
//           navigator.userAgent,
//         );

//       if (prefersReducedMotion || deviceMemory <= 2 || cores <= 2) {
//         setPerformanceMode("low");
//       } else if (deviceMemory <= 4 || cores <= 4 || isMobile) {
//         setPerformanceMode("medium");
//       } else {
//         setPerformanceMode("high");
//       }
//     };

//     checkPerformance();
//     const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
//     mediaQuery.addEventListener("change", checkPerformance);
//     return () => mediaQuery.removeEventListener("change", checkPerformance);
//   }, []);

//   return performanceMode;
// };

// /* ─────────────────────────────────────────────
//    Animated Counter (unchanged logic)
// ───────────────────────────────────────────── */
// const AnimatedCounter = ({ value, performanceMode }) => {
//   const [displayValue, setDisplayValue] = useState(0);
//   const numericValue = typeof value === "number" ? value : parseInt(value) || 0;

//   useEffect(() => {
//     if (performanceMode === "low" || value === "--") {
//       setDisplayValue(value);
//       return;
//     }
//     let startTime;
//     let animationFrame;
//     const duration = performanceMode === "medium" ? 500 : 1000;
//     const animate = (currentTime) => {
//       if (!startTime) startTime = currentTime;
//       const progress = Math.min((currentTime - startTime) / duration, 1);
//       const easeOutQuart = 1 - Math.pow(1 - progress, 4);
//       setDisplayValue(Math.floor(easeOutQuart * numericValue));
//       if (progress < 1) animationFrame = requestAnimationFrame(animate);
//     };
//     animationFrame = requestAnimationFrame(animate);
//     return () => {
//       if (animationFrame) cancelAnimationFrame(animationFrame);
//     };
//   }, [value, numericValue, performanceMode]);

//   return <span>{displayValue}</span>;
// };

// /* ─────────────────────────────────────────────
//    Stat Card — premium redesign
// ───────────────────────────────────────────── */
// const StatCard = ({
//   title,
//   value,
//   icon: Icon,
//   accentColor,
//   accentLight,
//   onClick,
//   performanceMode,
//   delay = 0,
//   index = 0,
// }) => {
//   const [isVisible, setIsVisible] = useState(false);

//   useEffect(() => {
//     const timer = setTimeout(() => setIsVisible(true), delay);
//     return () => clearTimeout(timer);
//   }, [delay]);

//   return (
//     <div
//       onClick={onClick}
//       className="stat-card"
//       style={{
//         "--accent": accentColor,
//         "--accent-light": accentLight,
//         opacity: performanceMode === "low" ? 1 : isVisible ? 1 : 0,
//         transform:
//           performanceMode === "low"
//             ? "none"
//             : isVisible
//               ? "translateY(0)"
//               : "translateY(20px)",
//         transition: `opacity 0.5s ease ${delay}ms, transform 0.5s ease ${delay}ms`,
//         animationDelay: `${delay}ms`,
//       }}
//     >
//       {/* Top row */}
//       <div className="stat-card__header">
//         <div className="stat-card__icon-wrap">
//           <Icon size={18} strokeWidth={1.8} />
//         </div>
//         <span className="stat-card__badge">Live</span>
//       </div>

//       {/* Value */}
//       <div className="stat-card__value">
//         <AnimatedCounter value={value} performanceMode={performanceMode} />
//       </div>

//       {/* Footer */}
//       <div className="stat-card__footer">
//         <span className="stat-card__title">{title}</span>
//         <div className="stat-card__cta">
//           View all <ChevronRight size={12} />
//         </div>
//       </div>

//       {/* Decorative stripe */}
//       <div className="stat-card__stripe" />
//     </div>
//   );
// };

// /* ─────────────────────────────────────────────
//    Welcome Banner — premium redesign
// ───────────────────────────────────────────── */
// const WelcomeBanner = ({ user, performanceMode }) => {
//   const [isVisible, setIsVisible] = useState(false);

//   useEffect(() => {
//     const timer = setTimeout(() => setIsVisible(true), 50);
//     return () => clearTimeout(timer);
//   }, []);

//   const greeting = getGreeting();
//   const currentHour = new Date().getHours();

//   const timeLabel = useMemo(() => {
//     if (currentHour >= 5 && currentHour < 12) return "Morning";
//     if (currentHour >= 12 && currentHour < 17) return "Afternoon";
//     if (currentHour >= 17 && currentHour < 21) return "Evening";
//     return "Night";
//   }, [currentHour]);

//   const roleText =
//     user?.role === "admin" || user?.role === "techsales"
//       ? "Here's a live snapshot of your platform."
//       : "Track your projects and documents in one place.";

//   return (
//     <div
//       className="welcome-banner"
//       style={{
//         opacity: performanceMode === "low" ? 1 : isVisible ? 1 : 0,
//         transform:
//           performanceMode === "low"
//             ? "none"
//             : isVisible
//               ? "translateY(0)"
//               : "translateY(16px)",
//         transition: "opacity 0.6s ease, transform 0.6s ease",
//       }}
//     >
//       {/* Subtle noise texture overlay */}
//       <div className="welcome-banner__noise" />

//       {/* Dot grid */}
//       <div className="welcome-banner__dots" />

//       {/* Content */}
//       <div className="welcome-banner__content">
//         <div className="welcome-banner__eyebrow">
//           <Sparkles size={12} />
//           <span>Good {timeLabel}</span>
//         </div>

//         <h1 className="welcome-banner__heading">
//           {greeting}, <span className="welcome-banner__name">{user?.name}</span>{" "}
//           <span
//             className={performanceMode !== "low" ? "welcome-banner__wave" : ""}
//           >
//             👋
//           </span>
//         </h1>

//         <p className="welcome-banner__sub">{roleText}</p>

//         <div className="welcome-banner__meta">
//           <div className="meta-pill">
//             <span className="meta-pill__dot" />
//             All systems operational
//           </div>
//           <div className="meta-pill">
//             <Clock size={11} />
//             {new Date().toLocaleDateString("en-US", {
//               weekday: "short",
//               month: "short",
//               day: "numeric",
//             })}
//           </div>
//         </div>
//       </div>

//       {/* Right decorative chart bars */}
//       {performanceMode !== "low" && (
//         <div className="welcome-banner__deco" aria-hidden="true">
//           {[40, 65, 50, 80, 60, 90, 70].map((h, i) => (
//             <div
//               key={i}
//               className="deco-bar"
//               style={{ height: `${h}%`, animationDelay: `${i * 0.08}s` }}
//             />
//           ))}
//         </div>
//       )}
//     </div>
//   );
// };

// /* ─────────────────────────────────────────────
//    Quick Action Button
// ───────────────────────────────────────────── */
// const QuickAction = ({
//   label,
//   icon: Icon,
//   onClick,
//   color,
//   performanceMode,
// }) => (
//   <button
//     onClick={onClick}
//     className="quick-action"
//     style={{ "--qa-color": color }}
//   >
//     <div className="quick-action__icon">
//       <Icon size={16} strokeWidth={1.8} />
//     </div>
//     <span className="quick-action__label">{label}</span>
//     <ChevronRight size={13} className="quick-action__arrow" />
//   </button>
// );

// /* ─────────────────────────────────────────────
//    Main Dashboard
// ───────────────────────────────────────────── */
// function Dashboard() {
//   const { user } = useAuth();
//   const api = useAxios();
//   const navigate = useNavigate();
//   const performanceMode = usePerformanceMode();
//   const { clearBreadcrumb } = useBreadcrumb();
//   const { sendMessage } = useAiChatApi();

//   useEffect(() => {
//     clearBreadcrumb();
//   }, [clearBreadcrumb]);

//   const [stats, setStats] = useState({
//     customers: "--",
//     projects: "--",
//     documents: "--",
//   });
//   const [isLoading, setIsLoading] = useState(true);

//   const loadStats = async () => {
//     try {
//       setIsLoading(true);
//       let res;
//       if (user.role === "admin" || user.role === "techsales") {
//         res = await api.get("/dashboard/admin");
//         setStats({
//           customers: res.data.totalCustomers,
//           projects: res.data.totalProjects,
//           documents: res.data.totalDocuments,
//         });
//       } else {
//         res = await api.get("/dashboard/customer");
//         setStats({
//           projects: res.data.totalProjects,
//           documents: res.data.totalDocuments,
//         });
//       }
//     } catch (err) {
//       console.error("Dashboard load error:", err);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (user) loadStats();
//   }, [user]);

//   const isAdmin = user?.role === "admin" || user?.role === "techsales";

//   const quickActions = [
//     ...(isAdmin
//       ? [
//           {
//             label: "Add Customer",
//             icon: Users,
//             path: "/admin/customers/new",
//             color: "#f43f5e",
//           },
//         ]
//       : [
//           {
//             label: "My Account",
//             icon: Users,
//             path: "/profile",
//             color: "#f43f5e",
//           },
//           {
//             label: "Get Help",
//             icon: Activity,
//             path: "/support",
//             color: "#8b5cf6",
//           },
//         ]),
//     {
//       label: "Projects",
//       icon: Folder,
//       path: "/projects",
//       color: "#0ea5e9",
//     },
//   ];

//   return (
//     <div className="db-root">
//       <style>{`
//         /* ── Tokens ────────────────────────────────────────────── */
//         .db-root {
//           --bg: #f8f9fc;
//           --surface: #ffffff;
//           --surface-2: #f3f4f8;
//           --border: #e8eaf0;
//           --border-strong: #d4d7e3;
//           --text-primary: #0f1117;
//           --text-secondary: #60647a;
//           --text-tertiary: #9498b0;
//           --radius-sm: 10px;
//           --radius-md: 16px;
//           --radius-lg: 22px;
//           --shadow-sm: 0 1px 3px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.04);
//           --shadow-md: 0 4px 16px rgba(0,0,0,0.06), 0 1px 4px rgba(0,0,0,0.04);
//           --shadow-lg: 0 12px 32px rgba(0,0,0,0.08), 0 4px 8px rgba(0,0,0,0.04);
//           --font-display: 'Sora', 'DM Sans', system-ui, sans-serif;
//           --font-body: 'DM Sans', system-ui, sans-serif;

//           min-height: 100vh;
//           background: var(--bg);
//           font-family: var(--font-body);
//           color: var(--text-primary);
//           padding: 24px 20px 48px;
//         }

//         @media (min-width: 640px) { .db-root { padding: 32px 28px 64px; } }
//         @media (min-width: 1024px) { .db-root { padding: 40px 40px 80px; } }

//         .db-inner {
//           max-width: 1100px;
//           margin: 0 auto;
//           display: flex;
//           flex-direction: column;
//           gap: 24px;
//         }
//         @media (min-width: 640px) { .db-inner { gap: 32px; } }

//         /* ── Welcome Banner ────────────────────────────────────── */
//         .welcome-banner {
//           position: relative;
//           background: var(--surface);
//           border: 1px solid var(--border);
//           border-radius: var(--radius-lg);
//           padding: 32px 28px;
//           overflow: hidden;
//           box-shadow: var(--shadow-md);
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           gap: 24px;
//         }
//         @media (min-width: 768px) {
//           .welcome-banner { padding: 40px 44px; }
//         }

//         /* subtle top accent line */
//         .welcome-banner::before {
//           content: '';
//           position: absolute;
//           top: 0; left: 0; right: 0;
//           height: 3px;
//           background: linear-gradient(90deg, #6366f1, #0ea5e9, #06b6d4);
//           border-radius: var(--radius-lg) var(--radius-lg) 0 0;
//         }

//         .welcome-banner__noise {
//           position: absolute;
//           inset: 0;
//           opacity: 0.018;
//           pointer-events: none;
//           background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
//           background-size: 200px;
//         }

//         .welcome-banner__dots {
//           position: absolute;
//           inset: 0;
//           pointer-events: none;
//           opacity: 0.035;
//           background-image: radial-gradient(circle, #64748b 1px, transparent 1px);
//           background-size: 24px 24px;
//         }

//         .welcome-banner__content {
//           position: relative;
//           z-index: 1;
//           flex: 1;
//           min-width: 0;
//         }

//         .welcome-banner__eyebrow {
//           display: inline-flex;
//           align-items: center;
//           gap: 6px;
//           font-size: 11px;
//           font-weight: 600;
//           letter-spacing: 0.08em;
//           text-transform: uppercase;
//           color: #6366f1;
//           background: #eef2ff;
//           border: 1px solid #c7d2fe;
//           border-radius: 100px;
//           padding: 4px 12px;
//           margin-bottom: 16px;
//         }

//         .welcome-banner__heading {
//           font-family: var(--font-display);
//           font-size: clamp(22px, 4vw, 36px);
//           font-weight: 700;
//           line-height: 1.2;
//           letter-spacing: -0.02em;
//           color: var(--text-primary);
//           margin: 0 0 10px;
//         }

//         .welcome-banner__name {
//           background: linear-gradient(135deg, #6366f1, #0ea5e9);
//           -webkit-background-clip: text;
//           -webkit-text-fill-color: transparent;
//           background-clip: text;
//         }

//         @keyframes wave {
//           0%, 100% { transform: rotate(0deg); }
//           25% { transform: rotate(20deg); }
//           75% { transform: rotate(-15deg); }
//         }
//         .welcome-banner__wave {
//           display: inline-block;
//           animation: wave 2.4s ease-in-out infinite;
//           transform-origin: 70% 80%;
//         }

//         .welcome-banner__sub {
//           font-size: 14px;
//           color: var(--text-secondary);
//           line-height: 1.6;
//           margin: 0 0 20px;
//           max-width: 420px;
//         }

//         .welcome-banner__meta {
//           display: flex;
//           flex-wrap: wrap;
//           gap: 8px;
//         }

//         .meta-pill {
//           display: inline-flex;
//           align-items: center;
//           gap: 6px;
//           font-size: 12px;
//           font-weight: 500;
//           color: var(--text-secondary);
//           background: var(--surface-2);
//           border: 1px solid var(--border);
//           border-radius: 100px;
//           padding: 5px 12px;
//         }

//         .meta-pill__dot {
//           width: 7px;
//           height: 7px;
//           border-radius: 50%;
//           background: #22c55e;
//           box-shadow: 0 0 0 3px rgba(34,197,94,0.15);
//           animation: pulse-green 2s ease-in-out infinite;
//         }

//         @keyframes pulse-green {
//           0%, 100% { box-shadow: 0 0 0 3px rgba(34,197,94,0.15); }
//           50% { box-shadow: 0 0 0 5px rgba(34,197,94,0.25); }
//         }

//         /* decorative bar chart */
//         .welcome-banner__deco {
//           display: none;
//           align-items: flex-end;
//           gap: 5px;
//           height: 72px;
//           flex-shrink: 0;
//           padding-right: 8px;
//         }
//         @media (min-width: 640px) { .welcome-banner__deco { display: flex; } }

//         @keyframes bar-rise {
//           from { transform: scaleY(0); opacity: 0; }
//           to   { transform: scaleY(1); opacity: 1; }
//         }

//         .deco-bar {
//           width: 10px;
//           border-radius: 4px 4px 0 0;
//           background: linear-gradient(180deg, #818cf8, #c7d2fe);
//           transform-origin: bottom;
//           animation: bar-rise 0.6s cubic-bezier(0.34,1.56,0.64,1) both;
//         }

//         /* ── Section header ────────────────────────────────────── */
//         .section-header {
//           display: flex;
//           align-items: flex-end;
//           justify-content: space-between;
//           gap: 12px;
//         }

//         .section-header__title {
//           font-family: var(--font-display);
//           font-size: 18px;
//           font-weight: 700;
//           letter-spacing: -0.01em;
//           color: var(--text-primary);
//           margin: 0 0 3px;
//         }

//         .section-header__sub {
//           font-size: 13px;
//           color: var(--text-tertiary);
//           margin: 0;
//         }

//         .section-header__tag {
//           font-size: 11px;
//           font-weight: 600;
//           letter-spacing: 0.05em;
//           color: var(--text-tertiary);
//           background: var(--surface-2);
//           border: 1px solid var(--border);
//           border-radius: 100px;
//           padding: 4px 10px;
//           white-space: nowrap;
//         }

//         /* ── Stat Cards ────────────────────────────────────────── */
//         .stats-grid {
//           display: grid;
//           gap: 16px;
//           grid-template-columns: 1fr;
//         }
//         @media (min-width: 480px) { .stats-grid { grid-template-columns: 1fr 1fr; } }
//         @media (min-width: 900px) { .stats-grid--3 { grid-template-columns: 1fr 1fr 1fr; } }

//         .stat-card {
//           position: relative;
//           background: var(--surface);
//           border: 1px solid var(--border);
//           border-radius: var(--radius-md);
//           padding: 24px 22px 20px;
//           cursor: pointer;
//           overflow: hidden;
//           box-shadow: var(--shadow-sm);
//           transition: transform 0.22s cubic-bezier(0.34,1.56,0.64,1),
//                       box-shadow 0.22s ease,
//                       border-color 0.2s ease;
//           display: flex;
//           flex-direction: column;
//           gap: 16px;
//         }

//         .stat-card:hover {
//           transform: translateY(-3px) scale(1.005);
//           box-shadow: var(--shadow-lg);
//           border-color: color-mix(in srgb, var(--accent) 40%, var(--border));
//         }

//         .stat-card:active {
//           transform: translateY(-1px) scale(1.002);
//         }

//         /* left accent stripe */
//         .stat-card__stripe {
//           position: absolute;
//           left: 0; top: 12px; bottom: 12px;
//           width: 3px;
//           background: var(--accent);
//           border-radius: 0 3px 3px 0;
//           opacity: 0;
//           transition: opacity 0.2s ease;
//         }
//         .stat-card:hover .stat-card__stripe { opacity: 1; }

//         /* top-right glow */
//         .stat-card::after {
//           content: '';
//           position: absolute;
//           top: -40px; right: -40px;
//           width: 120px; height: 120px;
//           border-radius: 50%;
//           background: var(--accent-light);
//           opacity: 0;
//           transition: opacity 0.3s ease;
//           pointer-events: none;
//         }
//         .stat-card:hover::after { opacity: 1; }

//         .stat-card__header {
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//         }

//         .stat-card__icon-wrap {
//           width: 38px;
//           height: 38px;
//           border-radius: 10px;
//           background: var(--accent-light);
//           color: var(--accent);
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           transition: transform 0.25s cubic-bezier(0.34,1.56,0.64,1);
//         }
//         .stat-card:hover .stat-card__icon-wrap {
//           transform: scale(1.12) rotate(-4deg);
//         }

//         .stat-card__badge {
//           font-size: 10px;
//           font-weight: 700;
//           letter-spacing: 0.07em;
//           text-transform: uppercase;
//           color: #22c55e;
//           background: #f0fdf4;
//           border: 1px solid #bbf7d0;
//           border-radius: 100px;
//           padding: 3px 8px;
//           display: flex;
//           align-items: center;
//           gap: 4px;
//         }
//         .stat-card__badge::before {
//           content: '';
//           width: 5px; height: 5px;
//           border-radius: 50%;
//           background: #22c55e;
//           animation: pulse-green 2s ease-in-out infinite;
//         }

//         .stat-card__value {
//           font-family: var(--font-display);
//           font-size: clamp(36px, 5vw, 52px);
//           font-weight: 800;
//           letter-spacing: -0.03em;
//           color: var(--text-primary);
//           line-height: 1;
//         }

//         .stat-card__footer {
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           padding-top: 12px;
//           border-top: 1px solid var(--border);
//         }

//         .stat-card__title {
//           font-size: 13px;
//           font-weight: 500;
//           color: var(--text-secondary);
//         }

//         .stat-card__cta {
//           display: flex;
//           align-items: center;
//           gap: 3px;
//           font-size: 12px;
//           font-weight: 600;
//           color: var(--accent);
//           opacity: 0;
//           transform: translateX(-6px);
//           transition: opacity 0.2s ease, transform 0.2s ease;
//         }
//         .stat-card:hover .stat-card__cta {
//           opacity: 1;
//           transform: translateX(0);
//         }

//         /* ── Quick Actions ─────────────────────────────────────── */
//         .actions-panel {
//           background: var(--surface);
//           border: 1px solid var(--border);
//           border-radius: var(--radius-md);
//           padding: 24px 22px;
//           box-shadow: var(--shadow-sm);
//         }

//         .actions-panel__title {
//           font-family: var(--font-display);
//           font-size: 15px;
//           font-weight: 700;
//           color: var(--text-primary);
//           margin: 0 0 16px;
//           display: flex;
//           align-items: center;
//           gap: 8px;
//         }

//         .actions-panel__title::after {
//           content: '';
//           flex: 1;
//           height: 1px;
//           background: var(--border);
//         }

//         .actions-list {
//           display: grid;
//           grid-template-columns: 1fr;
//           gap: 8px;
//         }
//         @media (min-width: 480px) {
//           .actions-list { grid-template-columns: 1fr 1fr; }
//         }
//         @media (min-width: 900px) {
//           .actions-list { grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); }
//         }

//         .quick-action {
//           display: flex;
//           align-items: center;
//           gap: 12px;
//           padding: 13px 16px;
//           border-radius: var(--radius-sm);
//           background: var(--surface-2);
//           border: 1px solid var(--border);
//           cursor: pointer;
//           text-align: left;
//           transition: background 0.15s ease,
//                       border-color 0.15s ease,
//                       transform 0.2s cubic-bezier(0.34,1.56,0.64,1);
//           width: 100%;
//         }

//         .quick-action:hover {
//           background: color-mix(in srgb, var(--qa-color) 6%, white);
//           border-color: color-mix(in srgb, var(--qa-color) 30%, var(--border));
//           transform: translateX(3px);
//         }

//         .quick-action:active { transform: translateX(1px); }

//         .quick-action__icon {
//           width: 34px;
//           height: 34px;
//           border-radius: 9px;
//           background: color-mix(in srgb, var(--qa-color) 12%, white);
//           color: var(--qa-color);
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           flex-shrink: 0;
//           transition: background 0.15s ease;
//         }
//         .quick-action:hover .quick-action__icon {
//           background: color-mix(in srgb, var(--qa-color) 18%, white);
//         }

//         .quick-action__label {
//           font-size: 13px;
//           font-weight: 600;
//           color: var(--text-primary);
//           flex: 1;
//         }

//         .quick-action__arrow {
//           color: var(--text-tertiary);
//           flex-shrink: 0;
//           opacity: 0;
//           transform: translateX(-4px);
//           transition: opacity 0.15s ease, transform 0.15s ease;
//         }
//         .quick-action:hover .quick-action__arrow {
//           opacity: 1;
//           transform: translateX(0);
//         }

//         /* ── Google Fonts import (safe fallback) ───────────────── */
//         @import url('https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&family=DM+Sans:wght@400;500;600&display=swap');
//       `}</style>

//       <div className="db-inner">
//         {/* Welcome Banner */}
//         <WelcomeBanner user={user} performanceMode={performanceMode} />

//         {/* Stats Section */}
//         <div>
//           <div className="section-header" style={{ marginBottom: 16 }}>
//             <div>
//               <h2 className="section-header__title">Overview</h2>
//               <p className="section-header__sub">Real-time metrics</p>
//             </div>
//             <span className="section-header__tag">
//               {new Date().toLocaleDateString("en-US", {
//                 month: "short",
//                 day: "numeric",
//               })}
//             </span>
//           </div>

//           <div className={`stats-grid ${isAdmin ? "stats-grid--3" : ""}`}>
//             {isAdmin && (
//               <StatCard
//                 title="Total Customers"
//                 value={stats.customers}
//                 icon={Users}
//                 accentColor="#f43f5e"
//                 accentLight="rgba(244,63,94,0.10)"
//                 onClick={() => navigate("/admin/customers")}
//                 performanceMode={performanceMode}
//                 delay={80}
//                 index={0}
//               />
//             )}
//             <StatCard
//               title={isAdmin ? "Total Projects" : "My Projects"}
//               value={stats.projects}
//               icon={Folder}
//               accentColor="#6366f1"
//               accentLight="rgba(99,102,241,0.10)"
//               onClick={() => navigate("/projects")}
//               performanceMode={performanceMode}
//               delay={160}
//               index={1}
//             />
//             {/* Documents card kept as commented — uncomment when ready
//             <StatCard
//               title={isAdmin ? "Total Documents" : "My Documents"}
//               value={stats.documents}
//               icon={FileText}
//               accentColor="#0ea5e9"
//               accentLight="rgba(14,165,233,0.10)"
//               onClick={() => navigate("/documents")}
//               performanceMode={performanceMode}
//               delay={240}
//               index={2}
//             /> */}
//           </div>
//         </div>

//         {/* Quick Actions */}
//         <div className="actions-panel">
//           <h3 className="actions-panel__title">
//             <Zap size={15} style={{ color: "#f59e0b" }} />
//             Quick Actions
//           </h3>
//           <div className="actions-list">
//             {quickActions.map((action, idx) => (
//               <QuickAction
//                 key={idx}
//                 label={action.label}
//                 icon={action.icon}
//                 onClick={() => navigate(action.path)}
//                 color={action.color}
//                 performanceMode={performanceMode}
//               />
//             ))}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default Dashboard;

// src/pages/Dashboard.jsx

import React, { useState, useEffect, useMemo } from "react";
import { useAuth } from "../hooks/useAuth";
import { useAxios } from "../api/axios";
import {
  Users,
  Folder,
  FileText,
  Activity,
  Clock,
  Sparkles,
  ChevronRight,
  Zap,
} from "lucide-react";
import { getGreeting } from "../utils/getGreeting";
import { useNavigate } from "react-router-dom";
import { useBreadcrumb } from "../context/BreadcrumbContext";
import { useAiChatApi } from "../api/aiChatApi";

/* ─────────────────────────────────────────────
   Performance detection hook (UNCHANGED)
───────────────────────────────────────────── */
const usePerformanceMode = () => {
  const [performanceMode, setPerformanceMode] = useState("high");

  useEffect(() => {
    const checkPerformance = () => {
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      const deviceMemory = navigator.deviceMemory || 4;
      const cores = navigator.hardwareConcurrency || 4;

      const isMobile =
        /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
          navigator.userAgent,
        );

      if (prefersReducedMotion || deviceMemory <= 2 || cores <= 2) {
        setPerformanceMode("low");
      } else if (deviceMemory <= 4 || cores <= 4 || isMobile) {
        setPerformanceMode("medium");
      } else {
        setPerformanceMode("high");
      }
    };

    checkPerformance();

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    mediaQuery.addEventListener("change", checkPerformance);

    return () => mediaQuery.removeEventListener("change", checkPerformance);
  }, []);

  return performanceMode;
};

/* ─────────────────────────────────────────────
   Animated Counter
───────────────────────────────────────────── */
const AnimatedCounter = ({ value, performanceMode }) => {
  const [displayValue, setDisplayValue] = useState(0);

  const numericValue = typeof value === "number" ? value : parseInt(value) || 0;

  useEffect(() => {
    if (performanceMode === "low" || value === "--") {
      setDisplayValue(value);
      return;
    }

    let startTime;
    let animationFrame;

    const duration = performanceMode === "medium" ? 500 : 1000;

    const animate = (currentTime) => {
      if (!startTime) startTime = currentTime;

      const progress = Math.min((currentTime - startTime) / duration, 1);

      const easeOutQuart = 1 - Math.pow(1 - progress, 4);

      setDisplayValue(Math.floor(easeOutQuart * numericValue));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => {
      if (animationFrame) cancelAnimationFrame(animationFrame);
    };
  }, [value, numericValue, performanceMode]);

  return <span>{displayValue}</span>;
};

/* ─────────────────────────────────────────────
   Stat Card
───────────────────────────────────────────── */
const StatCard = ({
  title,
  value,
  icon: Icon,
  accentColor,
  onClick,
  performanceMode,
  delay = 0,
}) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), delay);

    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <button
      onClick={onClick}
      className={`
        relative
        overflow-hidden
        rounded-2xl
        border
        border-slate-200
        bg-white
        p-5
        shadow-sm
        transition-all
        duration-300
        hover:-translate-y-1
        hover:border-slate-300
        hover:shadow-lg
        active:scale-[0.99]
        text-left
        group
        w-full
      `}
      style={{
        opacity: performanceMode === "low" ? 1 : isVisible ? 1 : 0,
        transform:
          performanceMode === "low"
            ? "none"
            : isVisible
              ? "translateY(0)"
              : "translateY(20px)",
        transition: `all 0.5s ease ${delay}ms`,
      }}
    >
      <div
        className="absolute left-0 top-0 h-full w-1"
        style={{ background: accentColor }}
      />

      <div className="flex items-start justify-between">
        <div
          className="flex h-11 w-11 items-center justify-center rounded-xl"
          style={{
            backgroundColor: `${accentColor}15`,
            color: accentColor,
          }}
        >
          <Icon size={20} strokeWidth={1.8} />
        </div>

        <div className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-600">
          Live
        </div>
      </div>

      <div className="mt-6">
        <div className="text-4xl font-bold tracking-tight text-slate-900 md:text-5xl">
          <AnimatedCounter value={value} performanceMode={performanceMode} />
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
          <div className="text-sm font-medium text-slate-500">{title}</div>

          <div
            className="flex items-center gap-1 text-xs font-semibold opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100"
            style={{ color: accentColor }}
          >
            View
            <ChevronRight size={13} />
          </div>
        </div>
      </div>
    </button>
  );
};

/* ─────────────────────────────────────────────
   Welcome Banner
───────────────────────────────────────────── */
const WelcomeBanner = ({ user, performanceMode }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 50);

    return () => clearTimeout(timer);
  }, []);

  const greeting = getGreeting();

  const currentHour = new Date().getHours();

  const timeLabel = useMemo(() => {
    if (currentHour >= 5 && currentHour < 12) return "Morning";
    if (currentHour >= 12 && currentHour < 17) return "Afternoon";
    if (currentHour >= 17 && currentHour < 21) return "Evening";
    return "Night";
  }, [currentHour]);

  const roleText =
    user?.role === "admin" || user?.role === "techsales"
      ? "Here's a live overview of your platform performance and operations."
      : "Track your projects, activities and documents in one workspace.";

  return (
    <div
      className={`
        relative
        overflow-hidden
        rounded-3xl
        border
        border-slate-200
        bg-white
        p-6
        shadow-sm
        md:p-8
        lg:p-10
      `}
      style={{
        opacity: performanceMode === "low" ? 1 : isVisible ? 1 : 0,
        transform:
          performanceMode === "low"
            ? "none"
            : isVisible
              ? "translateY(0)"
              : "translateY(18px)",
        transition: "all 0.6s ease",
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-white to-cyan-50 opacity-80" />

      <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-600">
            <Sparkles size={12} />
            Good {timeLabel}
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl xl:text-5xl">
            {greeting},{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-cyan-500 bg-clip-text text-transparent">
              {user?.name}
            </span>{" "}
            👋
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600 md:text-base">
            {roleText}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              All systems operational
            </div>

            <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 shadow-sm">
              <Clock size={12} />
              {new Date().toLocaleDateString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
              })}
            </div>
          </div>
        </div>

        {performanceMode !== "low" && (
          <div className="hidden lg:flex items-end gap-2 h-24">
            {[40, 70, 55, 90, 60, 85, 75].map((h, i) => (
              <div
                key={i}
                className="w-3 rounded-t-full bg-gradient-to-t from-indigo-500 to-cyan-400"
                style={{
                  height: `${h}%`,
                  animation: "pulse 2s infinite",
                  animationDelay: `${i * 0.1}s`,
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   Quick Action
───────────────────────────────────────────── */
const QuickAction = ({ label, icon: Icon, onClick, color }) => {
  return (
    <button
      onClick={onClick}
      className="
        group
        flex
        items-center
        gap-4
        rounded-2xl
        border
        border-slate-200
        bg-white
        p-4
        transition-all
        duration-300
        hover:-translate-y-1
        hover:border-slate-300
        hover:shadow-md
        text-left
      "
    >
      <div
        className="flex h-11 w-11 items-center justify-center rounded-xl"
        style={{
          backgroundColor: `${color}15`,
          color,
        }}
      >
        <Icon size={18} />
      </div>

      <div className="flex-1">
        <div className="text-sm font-semibold text-slate-800">{label}</div>

        <div className="mt-1 text-xs text-slate-500">Open module</div>
      </div>

      <ChevronRight
        size={16}
        className="text-slate-400 transition-transform duration-300 group-hover:translate-x-1"
      />
    </button>
  );
};

/* ─────────────────────────────────────────────
   Dashboard
───────────────────────────────────────────── */
function Dashboard() {
  const { user } = useAuth();

  const api = useAxios();

  const navigate = useNavigate();

  const performanceMode = usePerformanceMode();

  const { clearBreadcrumb } = useBreadcrumb();

  const { sendMessage } = useAiChatApi();

  useEffect(() => {
    clearBreadcrumb();
  }, [clearBreadcrumb]);

  const [stats, setStats] = useState({
    customers: "--",
    projects: "--",
    documents: "--",
  });

  const [isLoading, setIsLoading] = useState(true);

  const loadStats = async () => {
    try {
      setIsLoading(true);

      let res;

      if (user.role === "admin" || user.role === "techsales") {
        res = await api.get("/dashboard/admin");

        setStats({
          customers: res.data.totalCustomers,
          projects: res.data.totalProjects,
          documents: res.data.totalDocuments,
        });
      } else {
        res = await api.get("/dashboard/customer");

        setStats({
          projects: res.data.totalProjects,
          documents: res.data.totalDocuments,
        });
      }
    } catch (err) {
      console.error("Dashboard load error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user) loadStats();
  }, [user]);

  const isAdmin = user?.role === "admin" || user?.role === "techsales";

  const quickActions = [
    ...(isAdmin
      ? [
          {
            label: "Add Customer",
            icon: Users,
            path: "/admin/customers/new",
            color: "#f43f5e",
          },
        ]
      : [
          {
            label: "My Account",
            icon: Users,
            path: "/profile",
            color: "#f43f5e",
          },
          {
            label: "Get Help",
            icon: Activity,
            path: "/support",
            color: "#8b5cf6",
          },
        ]),
    {
      label: "Projects",
      icon: Folder,
      path: "/projects",
      color: "#0ea5e9",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-5 sm:px-6 lg:px-8 xl:px-10">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 lg:gap-8">
        {/* Welcome Banner */}
        <WelcomeBanner user={user} performanceMode={performanceMode} />

        {/* Overview */}
        <section>
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                Overview
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Real-time platform insights and metrics
              </p>
            </div>

            <div className="inline-flex w-fit items-center rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-500 shadow-sm">
              {new Date().toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}
            </div>
          </div>

          <div
            className={`
              grid
              gap-5
              ${
                isAdmin
                  ? "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
                  : "grid-cols-1 md:grid-cols-2"
              }
            `}
          >
            {isAdmin && (
              <StatCard
                title="Total Customers"
                value={stats.customers}
                icon={Users}
                accentColor="#f43f5e"
                onClick={() => navigate("/admin/customers")}
                performanceMode={performanceMode}
                delay={80}
              />
            )}

            <StatCard
              title={isAdmin ? "Total Projects" : "My Projects"}
              value={stats.projects}
              icon={Folder}
              accentColor="#6366f1"
              onClick={() => navigate("/projects")}
              performanceMode={performanceMode}
              delay={160}
            />

            {/* Documents card intentionally unchanged/commented */}
            {/* 
            <StatCard
              title={isAdmin ? "Total Documents" : "My Documents"}
              value={stats.documents}
              icon={FileText}
              accentColor="#0ea5e9"
              onClick={() => navigate("/documents")}
              performanceMode={performanceMode}
              delay={240}
            />
            */}
          </div>
        </section>

        {/* Quick Actions */}
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
              <Zap size={18} />
            </div>

            <div>
              <h3 className="text-base font-bold text-slate-900">
                Quick Actions
              </h3>

              <p className="text-xs text-slate-500">
                Frequently used shortcuts
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {quickActions.map((action, idx) => (
              <QuickAction
                key={idx}
                label={action.label}
                icon={action.icon}
                onClick={() => navigate(action.path)}
                color={action.color}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default Dashboard;
