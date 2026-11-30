import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/admin/ResetPassword";


export const metadata = {
  title: "Reset Password | Global Crossfire Church UK",
  description: "Create a new password for your administrator account.",
};


function ResetPasswordFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950">
      <div className="text-center text-white">
        <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-white" />
        <p className="text-sm text-white/70">Loading password reset...</p>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<ResetPasswordFallback />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
