import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-white text-slate-900 font-sans">
      {/* Soft Background Gradient Blurs */}
      <div className="absolute -left-40 top-20 h-[500px] w-[500px] rounded-full bg-fuchsia-100/60 blur-[100px]" />
      <div className="absolute right-0 top-40 h-[600px] w-[600px] rounded-full bg-purple-100/60 blur-[120px]" />

      {/* Optional: Minimalist Header matching the image */}
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between p-6 md:px-12">
        <div className="text-xl font-bold tracking-tight">
          Dash<span className="text-fuchsia-600">Board</span>
        </div>
        <Link href="/dashboard" className="rounded-full bg-fuchsia-500 px-6 py-2 text-sm font-medium text-white shadow-md hover:bg-fuchsia-600 transition-colors">
          Sign up
        </Link>
      </header>

      {/* Main Hero Section */}
      <main className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 gap-12 px-6 pt-16 md:px-12 lg:grid-cols-2 lg:pt-28">
        
        {/* Left Column: Typography & CTA */}
        <div className="flex flex-col justify-center">
          <h1 className="mb-6 text-5xl font-bold leading-[1.15] tracking-tight text-slate-900 md:text-6xl lg:text-[4rem]">
            Best way to <br />
            tracking <span className="bg-gradient-to-r from-purple-600 to-fuchsia-500 bg-clip-text text-transparent">analytics</span>
          </h1>
          <p className="mb-10 max-w-md text-slate-500 leading-relaxed">
            Payment systems have become increasingly popular due to the widespread use of internet-based tracking.
          </p>
          <div className="flex items-center gap-6">
            <Link
              href="/dashboard"
              className="rounded-full bg-gradient-to-r from-purple-500 to-fuchsia-500 px-8 py-3.5 text-sm font-semibold text-white shadow-lg shadow-fuchsia-500/30 transition-transform hover:scale-105"
            >
              Get Started
            </Link>
          </div>
        </div>

        {/* Right Column: Floating UI Elements */}
        <div className="relative hidden h-[550px] w-full lg:block">
          
          {/* Decorative Connecting Line (SVG) */}
          <svg className="absolute left-0 top-1/2 -z-10 w-full -translate-y-1/2 stroke-purple-200" fill="none" viewBox="0 0 500 200">
            <path d="M 0 100 C 120 200, 200 -50, 400 150" strokeWidth="2" strokeLinecap="round" />
          </svg>

          {/* Floating Card 1: Main Gradient Stat Card (Replaces the Credit Card) */}
          <div className="absolute right-4 top-12 w-80 rounded-2xl bg-gradient-to-br from-purple-500 to-fuchsia-500 p-6 text-white shadow-2xl shadow-purple-500/20">
            <div className="mb-6 flex justify-between">
              <div className="text-sm font-medium opacity-90">Total Revenue</div>
              <div className="text-sm font-bold tracking-wider">PRO</div>
            </div>
            <div className="mb-2 text-3xl font-bold">$20,000.50</div>
            <div className="mt-8 flex justify-between text-xs opacity-80">
              <span>Updated</span>
              <span>12/26</span>
            </div>
          </div>

          {/* Floating Card 2: Bar Chart (Replaces the 'Income' card) */}
          <div className="absolute left-10 top-48 w-44 rounded-2xl bg-white p-5 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)]">
            <h3 className="mb-4 text-xs font-bold text-slate-800">Traffic Source</h3>
            <div className="flex h-20 items-end justify-between gap-1.5">
              <div className="w-full rounded-t-sm bg-slate-200" style={{ height: '40%' }}></div>
              <div className="w-full rounded-t-sm bg-fuchsia-300" style={{ height: '70%' }}></div>
              <div className="w-full rounded-t-sm bg-purple-500" style={{ height: '100%' }}></div>
              <div className="w-full rounded-t-sm bg-slate-200" style={{ height: '50%' }}></div>
              <div className="w-full rounded-t-sm bg-slate-200" style={{ height: '30%' }}></div>
            </div>
            <div className="mt-4 flex justify-between text-[10px] font-medium text-slate-400">
              <span className="text-fuchsia-500 bg-fuchsia-50 px-2 py-1 rounded">Week</span>
              <span className="px-2 py-1">Month</span>
            </div>
          </div>

          {/* Floating Card 3: Small user/stat card */}
          <div className="absolute right-20 top-60 flex items-center gap-3 rounded-xl bg-white p-3 shadow-[0_15px_40px_-12px_rgba(0,0,0,0.1)]">
            <div className="h-8 w-8 rounded-full bg-slate-200 overflow-hidden">
               {/* Placeholder for Avatar */}
               <div className="h-full w-full bg-purple-200" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-800">New User</div>
              <div className="text-[10px] text-slate-500">+12% this week</div>
            </div>
          </div>

          {/* Floating Card 4: Feature Badge (Replaces 'Easy Payment') */}
          <div className="absolute bottom-20 right-32 flex items-center gap-4 rounded-xl bg-white p-4 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)]">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 text-purple-600">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <div>
              <div className="text-sm font-bold text-slate-800">Live Tracking</div>
              <div className="text-[10px] text-slate-500">Real-time data updates</div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

