"use client";

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

import {
  getOverview,
  getRecentActivity,
  getTopProducts,
  OverviewResponse,
  RecentActivityItem,
  TopProductItem,
} from '../lib/api';

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
};

const formatPercent = (value: number) => {
  return `${(value * 100).toFixed(2)}%`;
};

const SkeletonCard = () => (
  <div className="flex flex-col rounded-xl border border-slate-200 dark:border-[#222228] bg-white dark:bg-[#151518] p-6 animate-pulse">
    <div className="h-4 w-24 rounded bg-slate-200 dark:bg-[#222228]" />
    <div className="mt-4 h-8 w-32 rounded bg-slate-200 dark:bg-[#222228]" />
  </div>
);

// SVGs
const SearchIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);
const BellIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405C18.21 15.21 18 14.7 18 14V11a6 6 0 10-12 0v3c0 .7-.21 1.21-.595 1.595L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
  </svg>
);
const SunIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
  </svg>
);
const MoonIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
  </svg>
);
const WaveIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 12h4l3-9 5 18 3-9h5" />
  </svg>
);
const DashboardIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
  </svg>
);

export default function DashboardPage() {
  const router = useRouter();
  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [topProducts, setTopProducts] = useState<TopProductItem[]>([]);
  const [recentActivity, setRecentActivity] = useState<RecentActivityItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  
  // DARK MODE STATE
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
    } else {
      const u = localStorage.getItem('user');
      if (u) setUser(JSON.parse(u));
    }
  }, [router]);

  const fetchDashboard = useCallback(async () => {
    try {
      setError(null);
      const [overviewResponse, topProductsResponse, recentActivityResponse] = await Promise.all([
        getOverview(),
        getTopProducts(),
        getRecentActivity(),
      ]);

      setOverview(overviewResponse);
      setTopProducts(topProductsResponse.items);
      setRecentActivity(recentActivityResponse.items);
    } catch (requestError: unknown) {
      console.error('Dashboard fetch failed:', requestError);
      const message = requestError instanceof Error ? requestError.message : 'Failed to load dashboard data.';
      if (message.includes('401')) {
        localStorage.removeItem('token');
        router.push('/login');
      } else {
        setError(`Unable to reach analytics API. ${message}`);
      }
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (!localStorage.getItem('token')) return;
    fetchDashboard();
    const intervalId = setInterval(fetchDashboard, 10000);
    return () => clearInterval(intervalId);
  }, [fetchDashboard]);

  const eventFunnelData = useMemo(() => {
    if (!overview) return [];
    const bv = overview.event_breakdown;
    const max = Math.max(bv.page_view, 1);
    return [
      { label: 'Visits', value: bv.page_view, pct: (bv.page_view / max) * 100, color: 'bg-purple-500' },
      { label: 'Carts', value: bv.add_to_cart, pct: (bv.add_to_cart / max) * 100, color: 'bg-fuchsia-400' },
      { label: 'Checkouts', value: bv.checkout_started, pct: (bv.checkout_started / max) * 100, color: 'bg-pink-400' },
      { label: 'Purchases', value: bv.purchase, pct: (bv.purchase / max) * 100, color: 'bg-emerald-400' },
    ];
  }, [overview]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    // REDIRECT TO HOMEPAGE ('/') INSTEAD OF '/login'
    router.push('/');
  };

  if (isLoading && !overview) {
    return (
      <div className={`${isDarkMode ? 'dark' : ''} flex min-h-screen w-full bg-slate-50 dark:bg-[#0A0A0A]`}>
        <div className="mx-auto w-full max-w-7xl p-8 grid gap-4 grid-cols-4">
          <SkeletonCard /><SkeletonCard /><SkeletonCard /><SkeletonCard />
        </div>
      </div>
    );
  }

  return (
    <div className={`${isDarkMode ? 'dark' : ''} flex min-h-screen w-full`}>
      <div className="flex w-full min-h-screen bg-slate-50 dark:bg-[#0A0A0C] text-slate-900 dark:text-slate-200 transition-colors duration-200 font-sans">
        
        {/* SIDEBAR */}
        <aside className="hidden lg:flex w-64 flex-col border-r border-slate-200 dark:border-[#1E1E24] bg-white dark:bg-[#121215] shrink-0 transition-colors z-20">
          <div className="h-16 flex items-center px-6 border-b border-slate-100 dark:border-white/5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-fuchsia-500/10 text-fuchsia-600 dark:bg-fuchsia-500/20 dark:text-fuchsia-400 flex items-center justify-center shadow-sm">
                 <WaveIcon />
              </div>
              <span className="font-bold tracking-tight bg-gradient-to-r from-purple-600 to-fuchsia-500 bg-clip-text text-transparent">Amboras</span>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-8 mt-2">
            <div>
               <h3 className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-2 px-3">Overview</h3>
               <nav className="flex flex-col gap-0.5">
                 <a href="#" className="flex items-center gap-3 px-3 py-2 bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400 rounded-lg text-sm font-medium transition-colors">
                   <DashboardIcon /> Dashboard
                 </a>
                 <a href="#" className="flex items-center gap-3 px-3 py-2 text-slate-500 hover:text-slate-900 hover:bg-slate-50 dark:hover:bg-white/5 dark:hover:text-white rounded-lg text-sm font-medium transition-colors">
                   <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg> Sales
                 </a>
                 <a href="#" className="flex items-center gap-3 px-3 py-2 text-slate-500 hover:text-slate-900 hover:bg-slate-50 dark:hover:bg-white/5 dark:hover:text-white rounded-lg text-sm font-medium transition-colors">
                   <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg> Products
                 </a>
                 <a href="#" className="flex items-center gap-3 px-3 py-2 text-slate-500 hover:text-slate-900 hover:bg-slate-50 dark:hover:bg-white/5 dark:hover:text-white rounded-lg text-sm font-medium transition-colors">
                   <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg> Customers
                 </a>
               </nav>
            </div>
            <div>
               <h3 className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-2 px-3">Finance</h3>
               <nav className="flex flex-col gap-0.5">
                 <a href="#" className="flex items-center gap-3 px-3 py-2 text-slate-500 hover:text-slate-900 hover:bg-slate-50 dark:hover:bg-white/5 dark:hover:text-white rounded-lg text-sm font-medium transition-colors">
                   <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> Revenue
                 </a>
                 <a href="#" className="flex items-center gap-3 px-3 py-2 text-slate-500 hover:text-slate-900 hover:bg-slate-50 dark:hover:bg-white/5 dark:hover:text-white rounded-lg text-sm font-medium transition-colors">
                   <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg> Analytics
                 </a>
               </nav>
            </div>
            
            {/* UPDATED LOGOUT BUTTON SECTION */}
            <div className="mt-auto px-2 pb-2">
               <button 
                 onClick={handleLogout} 
                 className="group flex w-full items-center justify-center gap-2 rounded-lg bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-600 transition-all hover:bg-rose-50 hover:text-rose-600 dark:bg-white/5 dark:text-slate-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-400 ring-1 ring-transparent hover:ring-rose-200 dark:hover:ring-rose-500/30 shadow-sm"
               >
                 <svg className="w-4 h-4 transition-transform group-hover:-translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg> 
                 Sign out
               </button>
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="flex-1 flex flex-col min-w-0">
          
          {/* TOP HEADER */}
          <header className="h-16 shrink-0 flex items-center justify-between px-6 border-b border-slate-200 dark:border-[#1E1E24] bg-white/80 dark:bg-[#121215]/80 backdrop-blur-md transition-colors relative z-10 shadow-sm">
             <div className="flex items-center gap-4">
               {/* Search */}
               <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-[#1A1A1E] rounded-md text-sm border border-transparent dark:border-[#2A2A30] text-slate-400 focus-within:ring-1 focus-within:ring-purple-500 w-64 lg:w-80 transition-all">
                  <SearchIcon />
                  <input type="text" placeholder="Search" className="bg-transparent border-none outline-none text-slate-900 dark:text-slate-200 w-full" />
                  <div className="text-[10px] font-mono border border-slate-300 dark:border-[#333] px-1 rounded bg-white dark:bg-[#222]">⌘K</div>
               </div>
             </div>
             
             <div className="flex items-center gap-5">
                <button className="text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors relative">
                  <BellIcon/>
                  <span className="w-2 h-2 rounded-full border-2 border-white dark:border-[#121215] bg-fuchsia-500 absolute top-0 right-0"></span>
                </button>
                <div className="w-[1px] h-6 bg-slate-200 dark:bg-[#2A2A30]"></div>
                <button onClick={() => setIsDarkMode(!isDarkMode)} className="w-8 h-8 flex items-center justify-center rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-[#1A1A1E] dark:hover:bg-[#2A2A30] text-slate-600 dark:text-slate-400 border border-transparent dark:border-[#2A2A30] transition-colors">
                   {isDarkMode ? <SunIcon/> : <MoonIcon/>}
                </button>
                
                <div className="flex items-center gap-2 pr-2">
                   <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-fuchsia-400 flex items-center justify-center text-white font-bold text-xs shadow-sm ring-2 ring-white dark:ring-[#121215] overflow-hidden">
                     {user?.email?.charAt(0).toUpperCase()}
                   </div>
                   <div className="hidden sm:flex flex-col text-xs pr-2">
                     <span className="font-medium text-slate-900 dark:text-slate-200 leading-tight">{user?.email?.split('@')[0] || 'David Chen'}</span>
                     <span className="text-slate-500 text-[10px] leading-tight">Manager</span>
                   </div>
                   <svg className="w-3 h-3 text-slate-400 cursor-pointer hover:text-slate-900 dark:hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
                </div>
             </div>
          </header>

          {/* DASHBOARD SCROLL AREA */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
            
            {error && (
              <div className="rounded-md bg-red-50 dark:bg-rose-900/10 p-4 text-sm text-red-700 dark:text-rose-400 border border-red-200 dark:border-rose-900/50">
                {error}
              </div>
            )}

            {/* Title & Time Range Filters */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
               <div>
                  <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Dashboard</h2>
                  <p className="text-sm text-slate-500 mt-1">Your store performance at a glance.</p>
               </div>
               <div className="flex items-center p-1 bg-slate-100 dark:bg-[#1A1A1E] rounded-md border border-slate-200 dark:border-[#2A2A30] text-xs font-medium">
                  <button className="px-3 py-1 bg-white dark:bg-[#2A2A30] text-slate-900 dark:text-white rounded shadow-sm border border-slate-200/50 dark:border-white/5 transition-all">Today</button>
                  <button className="px-3 py-1 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors">7 days</button>
                  <button className="px-3 py-1 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors">30 days</button>
                  <button className="px-3 py-1 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors">Quarter</button>
                  <button className="px-3 py-1 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors">Year</button>
               </div>
            </div>

            {/* LARGE SALES PERFORMANCE CHART */}
            <div className="p-6 bg-white dark:bg-[#151518] rounded-xl border border-slate-200 dark:border-[#222228] flex flex-col shadow-sm">
               <div className="flex items-center justify-between mb-8">
                 <h3 className="font-medium text-slate-900 dark:text-slate-100">Sales performance</h3>
               </div>
               
               <div className="flex-1 flex items-end justify-between min-h-[220px] relative">
                 {/* Faint Background Grid Lines */}
                 <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20 dark:opacity-40">
                   <div className="w-full h-px bg-slate-300 dark:bg-[#333]"></div>
                   <div className="w-full h-px border-t border-dashed border-slate-300 dark:border-[#333]"></div>
                   <div className="w-full h-px border-t border-dashed border-slate-300 dark:border-[#333]"></div>
                   <div className="w-full h-px bg-slate-300 dark:bg-[#333]"></div>
                 </div>

                 {overview?.revenueByDay?.map((item, idx) => {
                   const maxRev = Math.max(...(overview.revenueByDay.map(d => d.revenue) || []), 100);
                   const heightPct = Math.max((item.revenue / maxRev) * 100, 4);
                   return (
                     <div key={idx} className="flex flex-col items-center flex-1 h-full pt-4 group z-10">
                        <div className="w-full flex-1 flex justify-center items-end relative min-h-[180px]">
                          {/* Rich Tooltip directly styled from image */}
                          <div className="absolute -top-16 bg-white dark:bg-[#222228] text-slate-900 dark:text-white text-[11px] min-w-[120px] p-3 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 shadow-xl border border-slate-200 dark:border-[#33333C]">
                            <div className="font-mono text-[10px] text-slate-400 dark:text-slate-500 mb-2 border-b border-slate-100 dark:border-[#33333C] pb-1">{item.day} Breakdown</div>
                            <div className="flex justify-between mb-1"><span className="text-slate-500">Sales</span> <span className="font-medium">{formatCurrency(item.revenue)}</span></div>
                            <div className="flex justify-between"><span className="text-slate-500">Orders</span> <span className="font-medium">100+</span></div>
                          </div>
                          
                          {/* The Thick Gradient Bar */}
                          <div className="w-full mx-1 h-full relative group-hover:bg-slate-50 dark:group-hover:bg-[#1A1A1E] transition-colors flex items-end">
                            <div 
                               className="w-full bg-gradient-to-t from-transparent via-purple-600/30 dark:via-purple-600/50 to-purple-600 dark:to-purple-500 border-t-2 border-purple-600 dark:border-purple-400 transition-all duration-700 ease-out opacity-80 group-hover:opacity-100"
                               style={{ height: `${heightPct}%` }}
                            />
                          </div>
                        </div>
                        <span className="text-[10px] sm:text-xs text-slate-400 dark:text-slate-500 font-medium mt-3 uppercase tracking-wider">{item.day}</span>
                     </div>
                   )
                 })}
               </div>
            </div>

            {/* 4 METRIC CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
               {[
                 { title: 'Revenue', value: formatCurrency(overview?.revenue_today ?? 0), trend: '+8.4% vs yesterday', tBg: 'text-emerald-500', icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg> },
                 { title: 'Total orders', value: (overview?.event_breakdown.purchase ?? 0).toLocaleString(), trend: 'avg order value: $58.20', tBg: 'text-slate-500', icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg> },
                 { title: 'Returning customers', value: formatPercent(overview?.conversion_rate ?? 0), trend: '+4% this week', tBg: 'text-emerald-500', icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg> },
                 { title: 'Active users', value: '42', trend: 'real time', indicator: true, tBg: 'text-slate-500', icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg> },
               ].map((c, i) => (
                 <div key={i} className="p-5 bg-white dark:bg-[#151518] rounded-xl border border-slate-200 dark:border-[#222228] flex flex-col justify-between shadow-sm relative overflow-hidden group hover:border-purple-500/50 dark:hover:border-purple-500/50 transition-colors">
                    <div className="absolute inset-0 bg-gradient-to-br from-white to-slate-50 dark:from-[#151518] dark:to-[#121215] -z-10 group-hover:opacity-50 transition-opacity"></div>
                    <div className="flex justify-between items-start mb-3">
                       <span className="text-sm font-medium text-slate-800 dark:text-slate-100">{c.title}</span>
                       <span className="text-slate-400 dark:text-slate-500">{c.icon}</span>
                    </div>
                    <span className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white mb-2">{c.value}</span>
                    <div className="flex items-center gap-1.5 mt-auto">
                       <span className={`text-[11px] font-medium flex items-center gap-1 ${c.tBg}`}>
                         {c.title === 'Revenue' && <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M7 11V7m0 0h4m-4 0l6 6m2-3v4m0 0h-4m4 0l-6-6" /></svg>}
                         {c.trend}
                         {c.indicator && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>}
                       </span>
                    </div>
                 </div>
               ))}
            </div>

            {/* BOTTOM CHARTS */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
               
               {/* Customer Segments -> Funnel Bars Stacked */}
               <div className="p-6 bg-white dark:bg-[#151518] rounded-xl border border-slate-200 dark:border-[#222228] shadow-sm">
                 <div className="flex items-center justify-between mb-8">
                   <h3 className="font-medium text-slate-900 dark:text-slate-100">Customer segments</h3>
                   <div className="flex gap-4 text-[10px] text-slate-500">
                     <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded bg-fuchsia-500"></span> View</div>
                     <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded bg-purple-500"></span> Cart</div>
                   </div>
                 </div>
                 
                 <div className="flex gap-4 min-h-[160px] items-end pb-4 pt-4 border-b border-dashed border-slate-200 dark:border-[#2A2A30]">
                   {eventFunnelData.map((step, idx) => (
                     <div key={idx} className="flex-1 flex flex-col justify-end items-center group relative h-32">
                       <div className="w-full mx-2 rounded-md bg-slate-100 dark:bg-[#1A1A1E] relative overflow-hidden h-full flex items-end">
                         <div className={`w-full ${step.color} transition-all duration-700 rounded-md shadow`} style={{ height: `${step.pct}%` }}></div>
                         <div className="absolute bottom-2 w-full text-center text-[10px] text-white font-bold opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-md">{step.value}</div>
                       </div>
                       <span className="text-[10px] text-slate-400 mt-3 absolute -bottom-6">{step.label}</span>
                     </div>
                   ))}
                 </div>
               </div>

               {/* Top Categories -> Top Products Multiline Chart Mock */}
               <div className="p-6 bg-white dark:bg-[#151518] rounded-xl border border-slate-200 dark:border-[#222228] shadow-sm">
                 <div className="flex items-center justify-between mb-8">
                   <h3 className="font-medium text-slate-900 dark:text-slate-100 flex items-center gap-2">
                     Top categories
                     <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                   </h3>
                   <div className="flex gap-4 text-[10px] text-slate-500">
                     <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded bg-fuchsia-500"></span> P1</div>
                     <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded bg-purple-500"></span> P2</div>
                   </div>
                 </div>

                 <div className="flex flex-col gap-3">
                   {topProducts.slice(0, 4).map((p, i) => (
                      <div key={p.product_id} className="flex justify-between items-center group">
                        <div className="flex items-center gap-3">
                          <span className={`w-2 h-2 rounded-full ${i===0?'bg-fuchsia-500': i===1?'bg-purple-500': 'bg-slate-500'}`}></span>
                          <span className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white transition-colors cursor-default">{p.product_id}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="w-24 sm:w-32 h-px border-dashed border-b border-slate-200 dark:border-[#333]"></div>
                          <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">{formatCurrency(p.revenue)}</span>
                        </div>
                      </div>
                   ))}
                 </div>
               </div>

            </div>
          </div>
        </main>
      </div>
    </div>
  );
}