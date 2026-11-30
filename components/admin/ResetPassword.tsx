"use client";
import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, Loader2, LockKeyhole } from "lucide-react";
import Image from "next/image";


const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5 },
  },
};

export const ResetPasswordForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!token) {
      setError(
        "Your reset link is missing its token. Please request a new password reset link."
      );
      return;
    }

    if (password.length < 8) {
      setError("Your password must contain at least 12 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/reset-password/confirm", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token,
          password,
          confirmPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.error || "Unable to reset your password. Please try again."
        );
        return;
      }

      setSuccess(true);
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      console.error("RESET PASSWORD ERROR:", err);
      setError(
        "Something went wrong. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const renderPasswordInput = (
    id: string,
    label: string,
    value: string,
    setValue: (value: string) => void,
    visible: boolean,
    toggleVisibility: () => void,
    autoComplete: "new-password"
  ) => (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-medium text-slate-700"
      >
        {label}
      </label>

      <div className="relative">
        <LockKeyhole
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Enter your new password"
          autoComplete={autoComplete}
          minLength={8}
          required
          disabled={loading}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-12 text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
        />

        <button
          type="button"
          onClick={toggleVisibility}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 p-5 sm:p-6">
      {/* Animated Background */}
      <motion.div
        animate={{
          scale: [1, 1.1, 1],
          rotate: [0, 10, 0],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "linear",
        }}
        className="absolute inset-0"
      >
        <div className="absolute left-0 top-0 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-purple-600/20 blur-3xl" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 35, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7 }}
        className="relative z-10 w-full max-w-xl overflow-hidden rounded-3xl border border-white/10 bg-white shadow-2xl"
      >
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="p-7 sm:p-10 md:p-12"
        >
          {/* Header */}
          <motion.div variants={itemVariants} className="mb-9 text-center">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-transparent text-white shadow-lg">
              {/* <ShieldCheck size={30} /> */}
              <Image
              src="/images/logo.png"
              alt="Site logo"
              height={200}
              width={200}
              className="object-cover p-2 transition-transform duration-700 group-hover:scale-110"
            />
            </div>

            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Reset Your Password
            </h1>

            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500 sm:text-base">
              Create a new password for your Global Crossfire Church UK
              administrator account.
            </p>
          </motion.div>

          {/* Success State */}
          {success ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-green-200 bg-green-50 p-6 text-center"
            >
              <CheckCircle2
                size={42}
                className="mx-auto mb-4 text-green-600"
              />

              <h2 className="text-lg font-semibold text-green-800">
                Password Reset Successful
              </h2>

              <p className="mt-2 text-sm leading-6 text-green-700">
                Your password has been updated. You can now sign in using
                your new password.
              </p>

              <Link
                href="/admin/login"
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-secondary"
              >
                Continue to Login
                <ArrowRight size={17} />
              </Link>
            </motion.div>
          ) : !token ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center"
            >
              <LockKeyhole
                size={36}
                className="mx-auto mb-4 text-red-500"
              />

              <h2 className="font-semibold text-red-800">
                Invalid Reset Link
              </h2>

              <p className="mt-2 text-sm leading-6 text-red-700">
                This link is missing its reset token. Please request a new
                password reset link.
              </p>

              <Link
                href="/admin/forgot-password"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-secondary"
              >
                Request New Link
                <ArrowRight size={17} />
              </Link>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit}>
              <motion.div variants={itemVariants} className="space-y-5">
                {renderPasswordInput(
                  "new-password",
                  "New Password",
                  password,
                  setPassword,
                  showPassword,
                  () => setShowPassword((prev) => !prev),
                  "new-password"
                )}

                {renderPasswordInput(
                  "confirm-password",
                  "Confirm New Password",
                  confirmPassword,
                  setConfirmPassword,
                  showConfirmPassword,
                  () => setShowConfirmPassword((prev) => !prev),
                  "new-password"
                )}
              </motion.div>

              {/* Password Guidance */}
              <motion.div
                variants={itemVariants}
                className="mt-4 rounded-xl bg-slate-50 p-4"
              >
                <p className="text-xs font-medium text-slate-600">
                  Password requirements
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Use at least 12 characters. Choose a password that you
                  haven&apos;t used elsewhere.
                </p>
              </motion.div>

              {/* Error */}
              {error && (
                <div
                  role="alert"
                  className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                >
                  {error}
                </div>
              )}

              {/* Submit */}
              <motion.div variants={itemVariants} className="mt-7">
                <motion.button
                  type="submit"
                  whileHover={!loading ? { scale: 1.02 } : undefined}
                  whileTap={!loading ? { scale: 0.98 } : undefined}
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3.5 font-semibold text-white shadow-lg transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Updating Password...
                    </>
                  ) : (
                    <>
                      Reset Password
                      <ArrowRight size={18} />
                    </>
                  )}
                </motion.button>
              </motion.div>
            </form>
          )}

          {/* Back to Login */}
          {!success && (
            <motion.div
              variants={itemVariants}
              className="mt-8 text-center"
            >
              <Link
                href="/admin/login"
                className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-blue-600"
              >
                <ArrowLeft size={16} />
                Back to Login
              </Link>
            </motion.div>
          )}

          {/* Footer */}
          <motion.div
            variants={itemVariants}
            className="mt-9 border-t border-slate-100 pt-6 text-center"
          >
            <p className="text-xs text-slate-400">
              Global Crossfire Church UK
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Secure Church Administration Portal
            </p>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
};
