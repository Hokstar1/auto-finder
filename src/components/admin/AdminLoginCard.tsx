"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, ShieldCheck } from "lucide-react";
import { createClient, OAUTH_PENDING_STORAGE_KEY } from "@/lib/supabase/client";
import { BrandLogo } from "@/components/layout";
import { Button, Card, SectionTag } from "@/components/ui";

export interface AdminLoginCardProps {
  errorType?: string;
}

/**
 * Google Sign-In card for approved S&H Auto Finder admin accounts (no public sign-up).
 */
export function AdminLoginCard({ errorType }: AdminLoginCardProps) {
  const [loading, setLoading] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.sessionStorage.removeItem(OAUTH_PENDING_STORAGE_KEY);
    } catch {
      // Ignore storage access restrictions.
    }
  }, []);

  const errorMessage =
    clientError ||
    (errorType === "unauthorized"
      ? "Access denied: this account is not authorized."
      : errorType === "oauth_failed"
        ? "Google sign-in could not be completed. Please try again."
        : null);

  async function handleGoogleSignIn() {
    setLoading(true);
    setClientError(null);

    try {
      try {
        window.sessionStorage.setItem(OAUTH_PENDING_STORAGE_KEY, "1");
      } catch {
        // Ignore storage access restrictions; explicit /auth/callback still works.
      }

      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: {
            prompt: "select_account",
          },
        },
      });

      if (error) {
        try {
          window.sessionStorage.removeItem(OAUTH_PENDING_STORAGE_KEY);
        } catch {
          // Ignore storage access restrictions.
        }
        setClientError(error.message);
        setLoading(false);
      }
    } catch (err) {
      try {
        window.sessionStorage.removeItem(OAUTH_PENDING_STORAGE_KEY);
      } catch {
        // Ignore storage access restrictions.
      }
      setClientError(
        err instanceof Error ? err.message : "Failed to initialize Google sign-in."
      );
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-brand-gray flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <BrandLogo size="lg" framed priority />
          <SectionTag tone="red">Admin Portal</SectionTag>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold italic uppercase text-brand-black">
            S&amp;H Auto Finder <span className="text-brand-red">Staff Login</span>
          </h1>
          <p className="text-sm text-brand-muted max-w-sm">
            Restricted access for approved S&amp;H Auto Finder Gmail accounts only. Public
            sign-up is disabled.
          </p>
        </div>

        <Card surface="white" accentTop className="p-6 sm:p-8 space-y-5">
          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-3 border-l-4 border-brand-red bg-brand-red/5 p-3.5 text-sm text-brand-black"
            >
              <AlertTriangle
                className="mt-0.5 h-5 w-5 shrink-0 text-brand-red"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold text-brand-red">{errorMessage}</p>
                {errorType === "unauthorized" && (
                  <p className="mt-1 text-xs text-brand-muted">
                    Ask a Super Admin to add your Gmail address under Team Access, then try
                    signing in again.
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="space-y-3">
            <Button
              type="button"
              variant="secondary"
              size="lg"
              fullWidth
              isLoading={loading}
              onClick={handleGoogleSignIn}
            >
              {/* Google G mark */}
              <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.9-5.4 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.5 14.6 2.6 12 2.6 6.8 2.6 2.6 6.8 2.6 12s4.2 9.4 9.4 9.4c5.4 0 9-3.8 9-9.1 0-.6-.1-1.1-.2-1.6H12z"
                />
                <path
                  fill="#34A853"
                  d="M3.7 7.6l3.2 2.3C7.8 7.8 9.7 6.4 12 6.4c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.5 14.6 2.6 12 2.6 8.3 2.6 5.2 4.7 3.7 7.6z"
                />
                <path
                  fill="#FBBC05"
                  d="M12 21.4c2.5 0 4.7-.8 6.3-2.3l-2.9-2.4c-.8.6-1.9 1-3.4 1-2.6 0-4.8-1.7-5.6-4.1l-3.2 2.5c1.5 3.1 4.8 5.3 8.8 5.3z"
                />
                <path
                  fill="#4285F4"
                  d="M21 12.3c0-.6-.1-1.1-.2-1.6H12v3.9h5.4c-.3 1.2-1 2.2-2 2.9l2.9 2.4C20 18.2 21 15.5 21 12.3z"
                />
              </svg>
              Continue with Google
            </Button>
          </div>

          <div className="flex items-center gap-2 border-t border-brand-gray-border pt-4 text-xs text-brand-muted">
            <ShieldCheck className="h-4 w-4 shrink-0 text-brand-black" aria-hidden="true" />
            <span>Protected by Supabase Google OAuth &amp; Gmail Allowlist RLS.</span>
          </div>
        </Card>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-black hover:text-brand-red transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to public website
          </Link>
        </div>
      </div>
    </div>
  );
}
