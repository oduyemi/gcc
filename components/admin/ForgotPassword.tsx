"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, Mail } from "lucide-react";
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

export const ForgotPasswordForm = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError("Please enter your email address.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: normalizedEmail }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.error || "Unable to process your request. Please try again."
        );
        return;
      }

      setSuccess(
        data.message ||
          "If an account exists with that email, a password reset link has been sent."
      );
    } catch (err) {
      console.error("FORGOT PASSWORD ERROR:", err);
      setError(
        "Something went wrong. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  };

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
          <motion.div
            variants={itemVariants}
            className="mb-9 text-center"
          >
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-transparent text-white shadow-lg">
              {/* <LockKeyhole size={28} /> */}
              <Image
              src="/images/logo.png"
              alt="Site logo"
              height={200}
              width={200}
              className="object-cover p-2 transition-transform duration-700 group-hover:scale-110"
            />
            </div>

            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Forgot your password?
            </h1>

            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500 sm:text-base">
              No worries. Enter the email address associated with your
              administrator account and we&apos;ll send you a link to reset
              your password.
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
                size={38}
                className="mx-auto mb-4 text-green-600"
              />

              <h2 className="text-lg font-semibold text-green-800">
                Check your inbox
              </h2>

              <p className="mt-2 text-sm leading-6 text-green-700">
                {success}
              </p>

              <p className="mt-4 text-xs leading-5 text-green-700/80">
                If you don&apos;t see the email, check your spam or junk
                folder.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSuccess("");
                  setEmail("");
                }}
                className="mt-6 text-sm font-semibold text-green-800 underline underline-offset-4 hover:text-green-900"
              >
                Try another email address
              </button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit}>
              {/* Email */}
              <motion.div variants={itemVariants}>
                <label
                  htmlFor="reset-email"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="reset-email"
                    name="email"
                    type="email"
                    placeholder="Enter your admin email"
                    autoComplete="email"
                    autoFocus
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>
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
                      Sending reset link...
                    </>
                  ) : (
                    <>
                      Send Reset Link
                      <ArrowRight size={18} />
                    </>
                  )}
                </motion.button>
              </motion.div>
            </form>
          )}

          {/* Back to Login */}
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
