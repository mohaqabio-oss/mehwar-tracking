import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = {
  title: "Staff Sign In | Mehwar Al-Imdad Operations",
  description: "Sign in to the Mehwar Al-Imdad shipment operations portal.",
};

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
            <Compass className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-xl font-bold tracking-tight text-slate-900">
            Mehwar Al-Imdad
          </h1>
          <p className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-500">
            Operations Staff Portal
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6">
            <h2 className="text-base font-semibold text-slate-900">
              Sign in to your account
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Access shipment creation, milestone updates, and customs notes.
            </p>
          </div>

          <LoginForm />
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Public Tracking</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
