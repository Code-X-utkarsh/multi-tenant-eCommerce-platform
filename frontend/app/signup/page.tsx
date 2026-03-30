"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

// Reusable SVG Icons
const AppleIcon = () => <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M16.365 21.438c-1.378 1.408-2.825 1.442-4.14 1.442-1.353 0-2.613-.042-4.167-1.455C2.636 15.912 3.86 8.355 8.765 8.165c1.673.085 3.018 1.11 3.738 1.11.758 0 2.378-1.226 4.39-1.07 1.637.126 3.12 1.012 3.96 2.384-3.376 2.023-2.864 6.643.513 8.018-.756 1.848-2.035 3.515-3.398 5.126l-1.603-1.295zM12.015 7.842c-.22-2.348 1.638-4.467 3.935-4.842.345 2.45-1.925 4.58-3.935 4.842z"/></svg>;
const GoogleIcon = () => <svg viewBox="0 0 24 24" width="20" height="20"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>;
const XIcon = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 22.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>;
const UserIcon = () => <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>;
const PhoneIcon = () => <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-2.896-1.596-5.48-4.18-7.074-7.074l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" /></svg>;

export default function SignupPage() {
  const router = useRouter();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Replace with your actual signup API call
    setTimeout(() => {
      setIsLoading(false);
      router.push('/login');
    }, 1000);
  };

  return (
    <div className="flex min-h-screen w-full bg-white font-sans text-slate-900">
      
      {/* LEFT SIDE - FORM */}
      <div className="flex w-full flex-col justify-between lg:w-1/2 p-8 md:p-12 lg:p-16">
        {/* Top Nav */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
               <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            </div>
            <span className="font-bold text-lg hidden sm:block">Amboras</span>
          </div>
          <div className="text-sm font-medium text-slate-500 flex items-center gap-4">
            Already have an account?
            <Link href="/login" className="rounded-md border border-slate-200 px-4 py-2 text-slate-700 hover:bg-slate-50 transition-colors">
              Login
            </Link>
          </div>
        </div>

        {/* Main Form Container */}
        <div className="mx-auto w-full max-w-sm flex-1 flex flex-col justify-center mt-12 mb-12">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Create your account</h1>
            <p className="mt-2 text-sm text-slate-500">Enter your details to register.</p>
          </div>

          {/* Social Logins */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            <button className="flex justify-center rounded-lg border border-slate-200 py-2.5 hover:bg-slate-50 transition-colors"><AppleIcon /></button>
            <button className="flex justify-center rounded-lg border border-slate-200 py-2.5 hover:bg-slate-50 transition-colors"><GoogleIcon /></button>
            <button className="flex justify-center rounded-lg border border-slate-200 py-2.5 hover:bg-slate-50 transition-colors"><XIcon /></button>
          </div>

          <div className="relative flex items-center py-4 mb-2">
            <div className="flex-grow border-t border-slate-200"></div>
            <span className="mx-4 flex-shrink-0 text-xs text-slate-400 font-medium">OR</span>
            <div className="flex-grow border-t border-slate-200"></div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor="firstName">First Name <span className="text-blue-600">*</span></label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <UserIcon />
                </div>
                <input
                  id="firstName"
                  type="text"
                  required
                  className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition-all focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Alax"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor="lastName">Last Name <span className="text-blue-600">*</span></label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <UserIcon />
                </div>
                <input
                  id="lastName"
                  type="text"
                  required
                  className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition-all focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Jamson"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor="phone">Phone Number <span className="text-blue-600">*</span></label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <PhoneIcon />
                </div>
                <input
                  id="phone"
                  type="tel"
                  required
                  className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition-all focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+8801637466332"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="mt-6 w-full rounded-lg bg-blue-600 py-3.5 text-sm font-bold text-white shadow-md shadow-blue-600/20 hover:bg-blue-700 transition-all disabled:opacity-70"
            >
              {isLoading ? 'Registering...' : 'Register'}
            </button>
          </form>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between text-xs font-medium text-slate-400">
          <span>© 2026 Amboras</span>
          <button className="flex items-center gap-1 hover:text-slate-600">
             <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg> ENG 
          </button>
        </div>
      </div>

      {/* RIGHT SIDE - VISUAL (Hidden on Mobile) */}
      <div className="hidden lg:flex w-1/2 flex-col items-center justify-center bg-[#3b66f5] p-12 relative overflow-hidden">
        
        {/* Abstract Dashboard Mockup Container */}
        <div className="relative w-full max-w-lg aspect-[4/3] rounded-xl bg-white/10 p-2 shadow-2xl border border-white/20 backdrop-blur-sm mb-12 transform hover:-translate-y-2 transition-transform duration-500">
          <div className="w-full h-full bg-white rounded-lg shadow-inner overflow-hidden flex">
            {/* Sidebar mock */}
            <div className="w-1/3 bg-slate-50 border-r border-slate-100 p-4 flex flex-col gap-3">
              <div className="h-4 w-3/4 bg-slate-200 rounded"></div>
              <div className="h-3 w-1/2 bg-slate-200 rounded mt-4"></div>
              <div className="h-3 w-2/3 bg-slate-200 rounded"></div>
              <div className="h-3 w-1/2 bg-slate-200 rounded"></div>
            </div>
            {/* Main content mock */}
            <div className="w-2/3 p-4 flex flex-col gap-4">
               <div className="h-5 w-1/2 bg-slate-200 rounded mb-4"></div>
               <div className="h-8 w-full bg-slate-100 rounded border border-slate-200"></div>
               <div className="h-8 w-full bg-slate-100 rounded border border-slate-200"></div>
               <div className="h-8 w-full bg-slate-100 rounded border border-slate-200"></div>
            </div>
          </div>
        </div>

        {/* Marketing Copy */}
        <div className="text-center max-w-md text-white">
          <h2 className="text-2xl font-bold mb-4">Join our platform today and scale faster</h2>
          <p className="text-blue-100 text-sm leading-relaxed mb-8">
            Create an account to track your time off balance and manage requests with the Time Off widget, ensuring a stress-free experience.
          </p>
        </div>

      </div>
    </div>
  );
}