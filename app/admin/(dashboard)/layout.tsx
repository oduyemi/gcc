
"use client";

import { motion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ShieldAlert } from "lucide-react";

import { AdminSidebar } from "@/components/admin/Sidebar";
import { AdminTopbar } from "@/components/admin/Topbar";
import { cn } from "@/lib/utils";

type AuthStatus = "checking" | "authorized" | "error";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authStatus, setAuthStatus] = useState<AuthStatus>("checking");

  const verifyAdmin = useCallback(async () => {
    try {
      setAuthStatus("checking");

      const response = await fetch("/api/auth/me", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to verify administrator session.");
      }

      const data = await response.json();

      // Only administrators can access this dashboard.
      if (data.user?.role !== "admin") {
        router.replace("/admin/login");
        return;
      }

      setAuthStatus("authorized");
    } catch (error) {
      console.error("ADMIN AUTH ERROR:", error);
      setAuthStatus("error");
    }
  }, [router]);

  useEffect(() => {
    verifyAdmin();
  }, [verifyAdmin]);

  // Authentication loading screen
  if (authStatus === "checking") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />

          <p className="text-sm text-slate-400">
            Verifying administrator access...
          </p>
        </div>
      </div>
    );
  }

  // Authentication verification failed
  if (authStatus === "error") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-white">
        <div className="flex max-w-md flex-col items-center text-center">
          <ShieldAlert className="mb-4 h-12 w-12 text-red-400" />

          <h2 className="text-xl font-bold">
            Authentication Failed
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            We couldn't verify your administrator session.
            Please try again.
          </p>

          <button
            onClick={verifyAdmin}
            className="mt-6 rounded-xl bg-primary px-6 py-3 font-medium text-white transition hover:opacity-90"
          >
            Try Again
          </button>

          <button
            onClick={() => router.replace("/admin/login")}
            className="mt-3 text-sm text-slate-400 hover:text-white"
          >
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-white">

      {/* Animated Background */}

      <motion.div
        animate={{
          x: [0, 40, 0],
          y: [0, -30, 0],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="pointer-events-none fixed inset-0 -z-10"
      >
        <div className="absolute left-0 top-0 h-72 w-72 rounded-full bg-primary/10 blur-3xl sm:h-96 sm:w-96 lg:h-[500px] lg:w-[500px]" />

        <div className="absolute right-0 top-40 h-64 w-64 rounded-full bg-accent/20 blur-3xl sm:h-80 sm:w-80 lg:h-[400px] lg:w-[400px]" />

        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-chart-3/10 blur-3xl sm:h-96 sm:w-96 lg:h-[450px] lg:w-[450px]" />
      </motion.div>

      <div className="flex min-h-screen">

        <AdminSidebar
          collapsed={collapsed}
          mobileOpen={mobileOpen}
          onCollapse={() => setCollapsed(!collapsed)}
          onClose={() => setMobileOpen(false)}
        />

        <main
          className={cn(
            "flex min-h-screen min-w-0 flex-1 flex-col overflow-x-hidden transition-all duration-300",
            collapsed ? "lg:ml-24" : "lg:ml-[304px]"
          )}
        >
          <AdminTopbar
            setMobileOpen={() => setMobileOpen(true)}
          />

          <div className="flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
