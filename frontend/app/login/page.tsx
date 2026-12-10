"use client";

import { apiFetch, clearSession, errorMessage } from '@/lib/api';
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link"; 

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const router = useRouter(); 
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has('expired')) setNotice('Your session has expired. Please log in again.');
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);

    try {
      const res = await apiFetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const data = await res.json();

      if (res.ok) {
        clearSession();
        if (data.requires_reset) {
          localStorage.setItem("reset_token", data.token);
          router.replace("/setup-password");
          return;
        }

        const destinations: Record<number, string> = { 1: '/admin/dashboard', 2: '/faculty/dashboard', 3: '/learner/dashboard', 4: '/parent/dashboard' };
        if (!data.token || !destinations[data.user?.role_id]) throw new Error('The account has an unsupported role. Please contact the administrator.');
        localStorage.setItem("token", data.token);
        localStorage.setItem("role_id", data.user.role_id);
        
        router.replace(destinations[data.user.role_id]);
        
      } else {
        setError(data.error || "Login failed");
      }
    } catch (err) {
      setError(errorMessage(err, 'Unable to log in. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      className="relative min-h-screen bg-cover bg-center bg-no-repeat px-4 py-8 sm:px-8 lg:flex lg:items-center lg:py-12"
      style={{ backgroundImage: "url('/school-bg.png')" }}
    >
      <div className="absolute inset-0 bg-[#180b0b]/65" aria-hidden="true" />
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-16">
        <section aria-labelledby="login-title" className="relative z-10 order-1 w-full rounded-2xl bg-white p-6 shadow-xl shadow-black/20 sm:p-9 lg:order-2">
          <div className="mb-7 text-center">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#800000]">Prudencia D. Fule Memorial National High School</p>
            <h1 id="login-title" className="font-heading text-3xl font-bold text-[#292321]">Welcome to POMS</h1>
            <p className="mt-2 text-sm text-gray-600">Sign in to access your school portal.</p>
          </div>
        
        {notice && <p role="status" className="text-sm bg-amber-50 text-amber-800 p-3 rounded mb-4">{notice}</p>}
        {error && (
          <div role="alert" className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label htmlFor="username" className="block text-gray-700 font-bold mb-2">Username</label>
            <input 
              type="text" 
              id="username"
              autoComplete="username"
              maxLength={50}
              disabled={loading}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-[#800000]"
              required
            />
          </div>
          
          <div>
            <label htmlFor="password" className="block text-gray-700 font-bold mb-2">Password</label>
            <input 
              type="password" 
              id="password"
              autoComplete="current-password"
              disabled={loading}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-[#800000]"
              required
            />
          </div>

          {/* Updated Login Button to Maroon */}
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-[#3e0f0f] text-white font-bold py-2 px-4 rounded hover:bg-[#600000] transition duration-200 mt-2 disabled:opacity-60"
          >
            {loading ? 'Logging in…' : 'Log In'}
          </button>

          {/* Updated Forgot Password Link to Maroon */}
          <div className="flex justify-center mt-1 mb-2">
            <Link href="/forgot-password" className=" text-[#800000] hover:text-[#600000] hover:underline transition">
              Forgot Password?
            </Link>
          </div>
        </form>
        </section>

        <section aria-labelledby="about-title" className="relative z-10 order-2 px-1 py-2 text-white lg:order-1 lg:px-4">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.22em] text-red-200">Connecting our school community</p>
          <h2 id="about-title" className="font-heading max-w-xl text-4xl font-bold leading-tight text-white sm:text-5xl">
            Everything your school community needs, in one place.
          </h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-white/85">
            Welcome to POMS, the PDFMNHS Online Management System. Access essential school services, stay updated with important information, and manage school-related activities through one convenient platform.
          </p>
        </section>
      </div>
    </main>
  );
}
