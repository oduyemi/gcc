
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import {
  UserRound,
  ShieldCheck,
  CalendarDays,
  Clock3,
  Save,
  LockKeyhole,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  Camera,
  Trash2,
  Upload,
} from "lucide-react";

interface AdminProfile {
  _id: string;
  fname: string;
  lname: string;
  email: string;
  role: "admin" | "user";
  image?: string | null;
  imagePublicId?: string | null;
  firstLogin: boolean;
  lastLogin?: string | null;
  createdAt: string;
  updatedAt: string;
}

interface ApiResponse {
  success: boolean;
  message?: string;
  user?: AdminProfile;
  image?: string | null;
  imagePublicId?: string | null;
}

interface Feedback {
  type: "success" | "error";
  message: string;
}

function formatDate(value?: string | null) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getInitials(fname: string, lname: string) {
  return `${fname?.charAt(0) ?? ""}${lname?.charAt(0) ?? ""}`.toUpperCase();
}

function FeedbackMessage({
  feedback,
}: {
  feedback: Feedback | null;
}) {
  if (!feedback) return null;

  const isSuccess = feedback.type === "success";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-start gap-2 rounded-lg border px-3 py-3 text-sm ${
        isSuccess
          ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
          : "border-red-500/20 bg-red-500/10 text-red-400"
      }`}
    >
      {isSuccess ? (
        <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
      ) : (
        <AlertCircle size={17} className="mt-0.5 shrink-0" />
      )}

      <span>{feedback.message}</span>
    </div>
  );
}

function FormField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  disabled = false,
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  disabled?: boolean;
  autoComplete?: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-medium text-slate-400">
        {label}
      </span>

      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete={autoComplete}
        className="h-11 w-full rounded-lg border border-white/10 bg-transparent px-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-orange-500/60 focus:ring-2 focus:ring-orange-500/10 disabled:cursor-not-allowed disabled:opacity-60"
      />
    </label>
  );
}

export default function ProfileSettings() {
  const [profile, setProfile] = useState<AdminProfile | null>(null);

  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [avatarBusy, setAvatarBusy] = useState(false);

  const [fname, setFname] = useState("");
  const [lname, setLname] = useState("");
  const [email, setEmail] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPasswords, setShowPasswords] = useState(false);

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const [profileFeedback, setProfileFeedback] =
    useState<Feedback | null>(null);

  const [avatarFeedback, setAvatarFeedback] =
    useState<Feedback | null>(null);

  const [passwordFeedback, setPasswordFeedback] =
    useState<Feedback | null>(null);

  // --------------------------------------------------
  // Load profile
  // --------------------------------------------------

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setProfileFeedback(null);

    try {
      const response = await fetch("/api/admin/profile", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const data: ApiResponse = await response.json();

      if (!response.ok || !data.success || !data.user) {
        throw new Error(data.message || "Unable to load profile.");
      }

      setProfile(data.user);
      setFname(data.user.fname);
      setLname(data.user.lname);
      setEmail(data.user.email);
    } catch (error) {
      setProfileFeedback({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to load your profile.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  // --------------------------------------------------
  // Update personal information
  // --------------------------------------------------

  async function handleProfileSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setProfileFeedback(null);

    if (!fname.trim() || !lname.trim() || !email.trim()) {
      setProfileFeedback({
        type: "error",
        message: "Please complete all profile fields.",
      });
      return;
    }

    setSavingProfile(true);

    try {
      const response = await fetch("/api/admin/profile", {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fname: fname.trim(),
          lname: lname.trim(),
          email: email.trim(),
        }),
      });

      const data: ApiResponse = await response.json();

      if (!response.ok || !data.success || !data.user) {
        throw new Error(data.message || "Unable to update profile.");
      }

      setProfile(data.user);
      setFname(data.user.fname);
      setLname(data.user.lname);
      setEmail(data.user.email);

      setProfileFeedback({
        type: "success",
        message: data.message || "Profile updated successfully.",
      });
    } catch (error) {
      setProfileFeedback({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to update your profile.",
      });
    } finally {
      setSavingProfile(false);
    }
  }

  // --------------------------------------------------
  // Upload / replace avatar
  // --------------------------------------------------

  async function handleAvatarChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    // Allow selecting the same image again later.
    event.target.value = "";

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setAvatarFeedback({
        type: "error",
        message: "Only JPG, PNG and WebP images are supported.",
      });
      return;
    }

    if (file.size === 0 || file.size > 5 * 1024 * 1024) {
      setAvatarFeedback({
        type: "error",
        message: "Your profile image must not exceed 5 MB.",
      });
      return;
    }

    setAvatarBusy(true);
    setAvatarFeedback(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/admin/profile/avatar", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      const data: ApiResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to update profile photo."
        );
      }

      setProfile((previous) =>
        previous
          ? {
              ...previous,
              image: data.image ?? null,
              imagePublicId:
                data.imagePublicId ?? previous.imagePublicId,
            }
          : previous
      );

      setAvatarFeedback({
        type: "success",
        message:
          data.message || "Profile photo updated successfully.",
      });
    } catch (error) {
      setAvatarFeedback({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to upload your profile photo.",
      });
    } finally {
      setAvatarBusy(false);
    }
  }

  // --------------------------------------------------
  // Remove avatar
  // --------------------------------------------------

  async function handleAvatarRemove() {
    if (!profile?.image || avatarBusy) return;

    const confirmed = window.confirm(
      "Are you sure you want to remove your profile photo?"
    );

    if (!confirmed) return;

    setAvatarBusy(true);
    setAvatarFeedback(null);

    try {
      const response = await fetch("/api/admin/profile/avatar", {
        method: "DELETE",
        credentials: "include",
      });

      const data: ApiResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to remove profile photo."
        );
      }

      setProfile((previous) =>
        previous
          ? {
              ...previous,
              image: null,
              imagePublicId: null,
            }
          : previous
      );

      setAvatarFeedback({
        type: "success",
        message:
          data.message || "Profile photo removed successfully.",
      });
    } catch (error) {
      setAvatarFeedback({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to remove your profile photo.",
      });
    } finally {
      setAvatarBusy(false);
    }
  }

  // --------------------------------------------------
  // Update password
  // --------------------------------------------------

  async function handlePasswordSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setPasswordFeedback(null);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordFeedback({
        type: "error",
        message: "Please complete all password fields.",
      });
      return;
    }

    if (newPassword.length < 8) {
      setPasswordFeedback({
        type: "error",
        message: "Your new password must contain at least 12 characters.",
      });
      return;
    }

    if (newPassword.length > 128) {
      setPasswordFeedback({
        type: "error",
        message: "Your new password cannot exceed 128 characters.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordFeedback({
        type: "error",
        message: "Your new passwords do not match.",
      });
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordFeedback({
        type: "error",
        message: "Your new password must be different from your current password.",
      });
      return;
    }

    setSavingPassword(true);

    try {
      const response = await fetch(
        "/api/admin/profile/password",
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            currentPassword,
            newPassword,
          }),
        }
      );

      const data: ApiResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to update password."
        );
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setPasswordFeedback({
        type: "success",
        message: data.message || "Password updated successfully.",
      });
    } catch (error) {
      setPasswordFeedback({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to update your password.",
      });
    } finally {
      setSavingPassword(false);
    }
  }

  // --------------------------------------------------
  // Loading state
  // --------------------------------------------------

  if (loading) {
    return (
      <div className="flex min-h-[360px] items-center justify-center rounded-xl border border-white/10 bg-transparent">
        <div className="flex items-center gap-3 text-sm text-slate-400">
          <Loader2
            size={18}
            className="animate-spin text-orange-500"
          />
          Loading profile...
        </div>
      </div>
    );
  }

  // --------------------------------------------------
  // Failed profile state
  // --------------------------------------------------

  if (!profile) {
    return (
      <div className="rounded-xl border border-white/10 bg-transparent p-8 text-center">
        <AlertCircle size={28} className="mx-auto text-red-400" />

        <h2 className="mt-4 font-semibold text-white">
          Unable to load profile
        </h2>

        <div className="mx-auto mt-3 max-w-md">
          <FeedbackMessage feedback={profileFeedback} />
        </div>

        <button
          type="button"
          onClick={() => void loadProfile()}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-orange-500"
        >
          <RefreshCw size={15} />
          Try again
        </button>
      </div>
    );
  }

  const fullName = `${profile.fname} ${profile.lname}`;

  // --------------------------------------------------
  // Main profile settings
  // --------------------------------------------------

  return (
    <div className="space-y-6">

      {/* Profile overview */}

      <section className="overflow-hidden rounded-xl border border-white/10 bg-transparent">
        <div className="h-24 bg-gradient-to-r from-orange-950/70 via-[#25150e] to-[#111]" />

        <div className="px-5 pb-5 sm:px-6">

          <div className="-mt-9 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">

            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">

              {/* Avatar */}

              <div className="relative h-[76px] w-[76px] shrink-0">
                {profile.image ? (
                  <img
                    src={profile.image}
                    alt={fullName}
                    className="h-full w-full rounded-xl border-4 border-[#111] bg-[#222] object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center rounded-xl border-4 border-[#111] bg-orange-600 text-xl font-bold text-white">
                    {getInitials(profile.fname, profile.lname)}
                  </div>
                )}

                {avatarBusy && (
                  <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/70">
                    <Loader2
                      size={20}
                      className="animate-spin text-white"
                    />
                  </div>
                )}
              </div>

              {/* Name and email */}

              <div className="min-w-0 pb-1">
                <h2 className="text-lg font-semibold text-white">
                  {fullName}
                </h2>

                <p className="mt-1 break-all text-sm text-slate-400">
                  {profile.email}
                </p>
              </div>
            </div>

            {/* Role */}

            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-orange-500/20 bg-orange-500/10 px-3 py-1.5 text-xs font-medium capitalize text-orange-400">
              <ShieldCheck size={14} />
              {profile.role}
            </span>
          </div>

          {/* Avatar actions */}

          <div className="mt-3">
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleAvatarChange}
              className="hidden"
            />

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                disabled={avatarBusy}
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {profile.image ? (
                  <Camera size={14} />
                ) : (
                  <Upload size={14} />
                )}

                {profile.image ? "Change photo" : "Upload photo"}
              </button>

              {profile.image && (
                <button
                  type="button"
                  onClick={handleAvatarRemove}
                  disabled={avatarBusy}
                  className="inline-flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/5 px-3 py-2 text-xs font-medium text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Trash2 size={14} />
                  Remove
                </button>
              )}
            </div>

            <p className="mt-2 text-[11px] text-slate-500">
              JPG, PNG or WebP. Maximum file size: 5 MB.
            </p>

            <div className="mt-3 max-w-md">
              <FeedbackMessage feedback={avatarFeedback} />
            </div>
          </div>

          {/* Account dates */}

          <div className="mt-6 grid gap-3 border-t border-white/10 pt-5 sm:grid-cols-2">

            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-slate-400">
                <CalendarDays size={16} />
              </div>

              <div>
                <p className="text-[11px] text-slate-500">
                  Account created
                </p>

                <p className="mt-1 text-xs font-medium text-slate-200">
                  {formatDate(profile.createdAt)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-slate-400">
                <Clock3 size={16} />
              </div>

              <div>
                <p className="text-[11px] text-slate-500">
                  Last login
                </p>

                <p className="mt-1 text-xs font-medium text-slate-200">
                  {formatDate(profile.lastLogin)}
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Personal information */}

      <section className="rounded-xl border border-white/10 bg-transparent">

        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4 sm:px-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-slate-300">
            <UserRound size={17} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-white">
              Personal information
            </h2>

            <p className="mt-0.5 text-xs text-slate-500">
              Update your account details and contact information.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleProfileSubmit}
          className="space-y-5 p-5 sm:p-6"
        >
          <FeedbackMessage feedback={profileFeedback} />

          <div className="grid gap-5 sm:grid-cols-2">

            <FormField
              label="First name"
              value={fname}
              onChange={setFname}
              placeholder="First name"
              autoComplete="given-name"
            />

            <FormField
              label="Last name"
              value={lname}
              onChange={setLname}
              placeholder="Last name"
              autoComplete="family-name"
            />

            <div className="sm:col-span-2">
              <FormField
                label="Email address"
                value={email}
                onChange={setEmail}
                placeholder="you@example.com"
                type="email"
                autoComplete="email"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-2 block text-xs font-medium text-slate-400">
                Account role
              </label>

              <div className="flex h-11 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 text-sm capitalize text-slate-400">
                <ShieldCheck size={15} />

                {profile.role}

                <span className="ml-auto text-[10px] text-slate-600">
                  Managed by system
                </span>
              </div>
            </div>

          </div>

          <div className="flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">

            <p className="text-xs text-slate-500">
              Your profile details are visible to authorized administrators.
            </p>

            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-orange-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {savingProfile ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Save size={15} />
              )}

              {savingProfile ? "Saving..." : "Save changes"}
            </button>

          </div>
        </form>
      </section>

      {/* Password settings */}

      <section className="rounded-xl border border-white/10 bg-transparent">

        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4 sm:px-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-slate-300">
            <LockKeyhole size={17} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-white">
              Change password
            </h2>

            <p className="mt-0.5 text-xs text-slate-500">
              Keep your administrator account secure.
            </p>
          </div>
        </div>

        <form
          onSubmit={handlePasswordSubmit}
          className="space-y-5 p-5 sm:p-6"
        >
          <FeedbackMessage feedback={passwordFeedback} />

          <div className="grid gap-5 sm:grid-cols-2">

            <div className="sm:col-span-2">
              <FormField
                label="Current password"
                value={currentPassword}
                onChange={setCurrentPassword}
                type={showPasswords ? "text" : "password"}
                placeholder="Enter current password"
                autoComplete="current-password"
              />
            </div>

            <FormField
              label="New password"
              value={newPassword}
              onChange={setNewPassword}
              type={showPasswords ? "text" : "password"}
              placeholder="Minimum 8 characters"
              autoComplete="new-password"
            />

            <FormField
              label="Confirm new password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              type={showPasswords ? "text" : "password"}
              placeholder="Repeat new password"
              autoComplete="new-password"
            />

          </div>

          <button
            type="button"
            onClick={() =>
              setShowPasswords((value) => !value)
            }
            className="inline-flex items-center gap-2 text-xs text-slate-400 transition hover:text-white"
          >
            {showPasswords ? (
              <EyeOff size={14} />
            ) : (
              <Eye size={14} />
            )}

            {showPasswords ? "Hide passwords" : "Show passwords"}
          </button>

          <div className="flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">

            <p className="text-xs text-slate-500">
              Use at least 12 characters. Avoid reusing an old password.
            </p>

            <button
              type="submit"
              disabled={savingPassword}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {savingPassword ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <LockKeyhole size={15} />
              )}

              {savingPassword
                ? "Updating..."
                : "Update password"}
            </button>

          </div>
        </form>
      </section>

      {/* Account security */}

      <section className="rounded-xl border border-white/10 bg-transparent p-5 sm:p-6">

        <div className="flex items-start gap-3">

          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
            <ShieldCheck size={17} />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">
              Account security
            </h3>

            <p className="mt-1 text-xs leading-5 text-slate-400">
              Your administrator account is protected by authenticated
              sessions. Never share your password or leave your account
              signed in on a shared device.
            </p>
          </div>

        </div>
      </section>
    </div>
  );
}
