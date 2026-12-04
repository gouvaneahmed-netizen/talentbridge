"use client";

import React from "react";
import { ThemeProvider } from "next-themes";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, X } from "lucide-react";
import { PlatformProvider, usePlatform } from "@/context/PlatformContext";

function ToastViewport() {
  const { toast, clearToast } = usePlatform();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-5 inset-x-3 sm:inset-x-auto sm:right-5 z-[100] sm:max-w-md pointer-events-none"
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="liquid-glass pointer-events-auto flex items-start gap-3 rounded-[14px] px-4 py-3.5"
          >
            {toast.type === "success" && (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
            )}
            {toast.type === "error" && (
              <Info className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
            )}
            {toast.type === "info" && (
              <Info className="h-5 w-5 shrink-0 text-primary mt-0.5" />
            )}
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-snug">
              {toast.text}
            </p>
            <button
              type="button"
              onClick={clearToast}
              aria-label="Fermer la notification"
              className="ml-1 rounded-md p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <PlatformProvider>
        {children}
        <ToastViewport />
      </PlatformProvider>
    </ThemeProvider>
  );
}
