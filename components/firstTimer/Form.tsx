"use client";
import { FormEvent, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {ArrowRight, CalendarDays, CheckCircle2, ChevronDown, Mail, MapPin, Phone, UserRound, Users, AlertCircle, Heart} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface FirstContactFormData {
  firstName: string;
  surname: string;
  address: string;
  postCode: string;
  mobileNumber: string;
  email: string;
  howDidYouHear: string;
  wasInvited: "yes" | "no";
  invitedBy: string;
  date: string;
}


const sources = [
  "Friend or Family",
  "Church Member",
  "Social Media",
  "Church Website",
  "Google Search",
  "Community Event",
  "Church Outreach",
  "Walk-in",
  "Other",
];

const inputStyles = `
  h-12
  rounded-xl
  border-white/70
  bg-white/65
  px-4
  text-sm
  text-slate-800
  shadow-sm
  placeholder:text-slate-400
  transition-all
  focus-visible:border-[#AF3800]/40
  focus-visible:ring-[#AF3800]/15
`;

const labelStyles = `
  mb-2
  block
  text-sm
  font-semibold
  text-slate-700
`;


const initialFormData: FirstContactFormData = {
  firstName: "",
  surname: "",
  address: "",
  postCode: "",
  mobileNumber: "",
  email: "",
  howDidYouHear: "",
  wasInvited: "no",
  invitedBy: "",
  date: "",
};


export const FirstContactForm = () => {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] =
    useState<FirstContactFormData>(initialFormData);

  const wasInvited = formData.wasInvited;

  const updateField = (
    field: keyof FirstContactFormData,
    value: string
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
  };

  const handleInvitationChange = (value: "yes" | "no") => {
    setFormData((previous) => ({
      ...previous,
      wasInvited: value,
      invitedBy: value === "no" ? "" : previous.invitedBy,
    }));

    setError("");
  };

  
  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (loading) return;

    const firstName = formData.firstName.trim();
    const surname = formData.surname.trim();
    const phone = formData.mobileNumber.trim();
    const email = formData.email.trim().toLowerCase();
    if (!phone && !email) {
      setError(
        "Please provide either your phone number or email address so we can contact you."
      );
      return;
    }

    if (email && !/^\S+@\S+\.\S+$/.test(email)) {
      setError("Please provide a valid email address.");
      return;
    }

    if (!firstName || !surname) {
      setError("Please provide both your first name and surname.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const payload: FirstContactFormData = {
        ...formData,
        firstName,
        surname,
        address: formData.address.trim(),
        postCode: formData.postCode.trim(),
        mobileNumber: phone,
        email,
        invitedBy:
          wasInvited === "yes"
            ? formData.invitedBy.trim()
            : "",
      };

      const response = await fetch("/api/first-contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || result?.success === false) {
        throw new Error(
          result?.message ||
            result?.error ||
            "We couldn't send your details just yet. Please try again."
        );
      }

      setFormData({ ...initialFormData });
      setSuccess(true);
    } catch (err) {
      console.error("First contact submission failed:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <section className="relative w-full py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-10 text-center"
          >
            <div
              className="
                relative mx-auto mb-6
                flex h-16 w-16 items-center
                justify-center overflow-hidden
                rounded-2xl border border-white/70
                bg-white/60 shadow-lg
                backdrop-blur-xl
              "
            >
              <Link
                href="/"
                aria-label="Global Crossfire Church UK homepage"
                className="relative block h-full w-full"
              >
                <Image
                  src="/images/logo.png"
                  alt="Global Crossfire Church UK logo"
                  fill
                  sizes="64px"
                  priority
                  className="object-contain p-2"
                />
              </Link>
            </div>

            <p
              className="
                text-[11px] font-black uppercase
                tracking-[.35em] text-[#AF3800]
              "
            >
              Global Crossfire Church UK
            </p>

            <h1
              className="
                mt-4 text-4xl font-black
                tracking-tight text-slate-800
                sm:text-5xl
              "
            >
              We're Glad You're Here
              <span className="text-[#AF3800]">.</span>
            </h1>

            <p
              className="
                mx-auto mt-4 max-w-xl
                text-base leading-8 text-slate-600
              "
            >
              Welcome to Global Crossfire Church! Whether
              this is your very first visit or you've been
              worshipping with us for a little while, we're
              so happy you've connected with us. We'd love
              to get to know you better, so please take a
              moment to share a few details. We look forward
              to staying connected!
            </p>
          </motion.div>

          {/* Form is removed after successful submission */}
          <AnimatePresence mode="wait">
            {!success && (
              <motion.div
                key="first-contact-form"
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
                className="
                  glass relative overflow-hidden
                  rounded-[2rem] p-6
                  sm:p-10 lg:p-12
                "
              >
                {/* Decorative accent */}
                <div
                  className="
                    absolute right-0 top-0
                    h-40 w-40 rounded-full
                    bg-[#AF3800]/5 blur-3xl
                  "
                />

                <form
                  onSubmit={handleSubmit}
                  className="relative"
                >
                  {/* Personal Information */}
                  <div className="mb-8">
                    <div className="mb-6 flex items-center gap-3">
                      <div
                        className="
                          flex h-11 w-11 items-center
                          justify-center rounded-xl
                          bg-[#AF3800]/10
                        "
                      >
                        <UserRound className="h-5 w-5 text-[#AF3800]" />
                      </div>

                      <div>
                        <h2 className="font-bold text-slate-800">
                          A Little About You
                        </h2>
                        <p className="text-sm text-slate-500">
                          We'd love to know your name and how to reach you.
                        </p>
                      </div>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2">

                      {/* Name */}
                    <div>
                      <Label htmlFor="firstName" className={labelStyles}>
                        First name
                        <span className="text-[#AF3800]"> *</span>
                      </Label>

                      <Input
                        id="firstName"
                        name="firstName"
                        autoComplete="given-name"
                        placeholder="Enter your first name"
                        className={inputStyles}
                        value={formData.firstName}
                        onChange={(e) =>
                          updateField("firstName", e.target.value)
                        }
                        required
                      />
                    </div>

                    {/* Surname */}
                    <div>
                      <Label htmlFor="surname" className={labelStyles}>
                        Surname
                        <span className="text-[#AF3800]"> *</span>
                      </Label>

                      <Input
                        id="surname"
                        name="surname"
                        autoComplete="family-name"
                        placeholder="Enter your surname"
                        className={inputStyles}
                        value={formData.surname}
                        onChange={(e) =>
                          updateField("surname", e.target.value)
                        }
                        required
                      />
                    </div>

                      {/* Address */}
                      <div className="sm:col-span-2">
                        <Label htmlFor="address" className={labelStyles}>
                          Where do you live?
                          <span className="text-[#AF3800]"> *</span>
                        </Label>

                        <div className="relative">
                          <MapPin
                            className="
                              absolute left-4 top-1/2
                              h-4 w-4 -translate-y-1/2
                              text-slate-400
                            "
                          />

                          <Input
                            id="address"
                            name="address"
                            autoComplete="street-address"
                            placeholder="House number and street"
                            className={`${inputStyles} pl-11`}
                            value={formData.address}
                            onChange={(e) =>
                              updateField("address", e.target.value)
                            }
                            required
                          />
                        </div>
                      </div>

                      {/* Postcode */}
                      <div>
                        <Label htmlFor="postCode" className={labelStyles}>
                          Postcode
                          <span className="text-[#AF3800]"> *</span>
                        </Label>

                        <Input
                          id="postCode"
                          name="postCode"
                          autoComplete="postal-code"
                          placeholder="e.g. CT9 1RP"
                          className={inputStyles}
                          value={formData.postCode}
                          onChange={(e) =>
                            updateField("postCode", e.target.value)
                          }
                          required
                        />
                      </div>

                      {/* Mobile */}                      
                      <div>
                        <Label htmlFor="mobileNumber" className={labelStyles}>
                          Phone number
                          {!formData.email.trim() && (
                            <span className="text-[#AF3800]"> *</span>
                          )}
                          {formData.email.trim() && (
                            <span className="ml-1 text-xs font-normal text-slate-400">
                              (Optional)
                            </span>
                          )}
                        </Label>

                        <div className="relative">
                          <Phone className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                          <Input
                            id="mobileNumber"
                            name="mobileNumber"
                            type="tel"
                            autoComplete="tel"
                            placeholder="Enter mobile number"
                            className={`${inputStyles} pl-11`}
                            value={formData.mobileNumber}
                            onChange={(e) =>
                              updateField("mobileNumber", e.target.value)
                            }
                            required={!formData.email.trim()}
                          />
                        </div>
                      </div>

                      {/* Email */}
                      <div>
                        <Label htmlFor="email" className={labelStyles}>
                          Email address
                          {!formData.mobileNumber.trim() && (
                            <span className="text-[#AF3800]"> *</span>
                          )}
                          {formData.mobileNumber.trim() && (
                            <span className="ml-1 text-xs font-normal text-slate-400">
                              (Optional)
                            </span>
                          )}
                        </Label>

                        <div className="relative">
                          <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                          <Input
                            id="email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            placeholder="you@example.com"
                            className={`${inputStyles} pl-11`}
                            value={formData.email}
                            onChange={(e) =>
                              updateField("email", e.target.value)
                            }
                            required={!formData.mobileNumber.trim()}
                          />
                        </div>
                      </div>

                      <p className="sm:col-span-2 -mt-2 text-xs leading-5 text-slate-500">
                        Please provide at least one contact method (phone number or
                        email address) so our Follow-up Team can stay in touch.
                      </p>
                    </div>
                  </div>

                  <div className="my-9 h-px bg-slate-200/80" />

                  {/* How You Found Us */}
                  <div className="mb-8">
                    <div className="mb-6 flex items-center gap-3">
                      <div
                        className="
                          flex h-11 w-11 items-center
                          justify-center rounded-xl
                          bg-[#AF3800]/10
                        "
                      >
                        <Users className="h-5 w-5 text-[#AF3800]" />
                      </div>

                      <div>
                        <h2 className="font-bold text-slate-800">
                          We'd Love to Know
                        </h2>
                        <p className="text-sm text-slate-500">
                          Tell us how you found your way to our church.
                        </p>
                      </div>
                    </div>

                    {/* Source */}
                    <div>
                      <Label
                        htmlFor="howDidYouHear"
                        className={labelStyles}
                      >
                        How did you first hear about Global Crossfire Church?
                        <span className="text-[#AF3800]"> *</span>
                      </Label>

                      <div className="relative">
                        <select
                          id="howDidYouHear"
                          name="howDidYouHear"
                          value={formData.howDidYouHear}
                          onChange={(e) =>
                            updateField("howDidYouHear", e.target.value)
                          }
                          required
                          className="
                            h-12 w-full appearance-none
                            rounded-xl border border-white/70
                            bg-white/65 px-4 pr-11
                            text-sm text-slate-700
                            shadow-sm outline-none
                            transition-all
                            focus:border-[#AF3800]/40
                            focus:ring-2 focus:ring-[#AF3800]/15
                          "
                        >
                          <option value="" disabled>
                            Select an option
                          </option>

                          {sources.map((source) => (
                            <option key={source} value={source}>
                              {source}
                            </option>
                          ))}
                        </select>

                        <ChevronDown
                          className="
                            pointer-events-none
                            absolute right-4 top-1/2
                            h-4 w-4 -translate-y-1/2
                            text-slate-400
                          "
                        />
                      </div>
                    </div>

                    {/* Invitation */}
                    <div className="mt-7">
                      <Label className={labelStyles}>
                        Did someone invite you to church?
                        <span className="text-[#AF3800]"> *</span>
                      </Label>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {(["yes", "no"] as const).map((option) => (
                          <button
                            key={option}
                            type="button"
                            onClick={() => handleInvitationChange(option)}
                            aria-pressed={wasInvited === option}
                            className={`
                              flex h-12 items-center justify-center
                              gap-3 rounded-xl border
                              text-sm font-semibold
                              transition-all duration-200
                              ${
                                wasInvited === option
                                  ? "border-[#AF3800]/40 bg-[#AF3800]/10 text-[#AF3800] shadow-sm"
                                  : "border-white/70 bg-white/50 text-slate-600 hover:bg-white/80"
                              }
                            `}
                          >
                            <span
                              className={`
                                flex h-4 w-4 items-center justify-center
                                rounded-full border
                                ${
                                  wasInvited === option
                                    ? "border-[#AF3800]"
                                    : "border-slate-400"
                                }
                              `}
                            >
                              {wasInvited === option && (
                                <span className="h-2 w-2 rounded-full bg-[#AF3800]" />
                              )}
                            </span>

                            {option === "yes"
                              ? "Yes, someone invited me"
                              : "No, I came on my own"}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Inviter */}
                    {wasInvited === "yes" && (
                      <motion.div
                        initial={{
                          opacity: 0,
                          height: 0,
                          y: 10,
                        }}
                        animate={{
                          opacity: 1,
                          height: "auto",
                          y: 0,
                        }}
                        transition={{ duration: 0.25 }}
                        className="mt-6"
                      >
                        <Label
                          htmlFor="invitedBy"
                          className={labelStyles}
                        >
                          Who invited you? We'd love to know!
                          <span className="text-[#AF3800]"> *</span>
                        </Label>

                        <Input
                          id="invitedBy"
                          name="invitedBy"
                          placeholder="Enter their name"
                          className={inputStyles}
                          value={formData.invitedBy}
                          onChange={(e) =>
                            updateField("invitedBy", e.target.value)
                          }
                          required
                        />
                      </motion.div>
                    )}
                  </div>

                  <div className="my-9 h-px bg-slate-200/80" />

                  {/* First Visit Date */}
                  <div className="mb-9">
                    <div className="mb-6 flex items-center gap-3">
                      <div
                        className="
                          flex h-11 w-11 items-center
                          justify-center rounded-xl
                          bg-[#AF3800]/10
                        "
                      >
                        <CalendarDays className="h-5 w-5 text-[#AF3800]" />
                      </div>

                      <div>
                        <h2 className="font-bold text-slate-800">
                          Your First Visit
                        </h2>
                        <p className="text-sm text-slate-500">
                          Help us remember when you first joined us.
                        </p>
                      </div>
                    </div>

                    <Label htmlFor="date" className={labelStyles}>
                      When did you first visit us?
                      <span className="text-[#AF3800]"> *</span>
                    </Label>

                    <Input
                      id="date"
                      name="date"
                      type="date"
                      className={inputStyles}
                      value={formData.date}
                      onChange={(e) =>
                        updateField("date", e.target.value)
                      }
                      required
                    />
                  </div>

                  {/* Submission Error */}
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      role="alert"
                      className="
                        mb-6 flex items-start gap-3
                        rounded-xl border border-red-200
                        bg-red-50 p-4 text-sm
                        font-medium text-red-700
                      "
                    >
                      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

                      <div>
                        <p className="font-bold">
                          Oops! We couldn't send your details just yet.
                        </p>
                        <p className="mt-1 font-normal">
                          {error} Please check your information and try again.
                          If the problem continues, we'd be happy to help.
                        </p>
                      </div>
                    </motion.div>
                  )}

                  {/* Submit */}
                  <Button
                    type="submit"
                    disabled={loading}
                    className="
                      h-14 w-full rounded-xl
                      bg-[#AF3800] text-base
                      font-bold text-white
                      shadow-lg shadow-[#AF3800]/15
                      transition-all duration-300
                      hover:-translate-y-0.5
                      hover:bg-[#912f04]
                      hover:shadow-xl
                      disabled:cursor-not-allowed
                      disabled:opacity-60
                    "
                  >
                    {loading ? (
                      "Sending your details..."
                    ) : (
                      <>
                        Send My Details
                        <ArrowRight className="ml-2 h-5 w-5" />
                      </>
                    )}
                  </Button>

                  <p
                    className="
                      mt-5 text-center text-xs
                      leading-6 text-slate-500
                    "
                  >
                    Your details will be treated with care and
                    used by our Follow-up Team to keep in touch
                    and help you feel connected. We're grateful
                    you shared them with us.
                  </p>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Footer */}
          <p
            className="
              mt-8 text-center text-xs
              font-medium tracking-wide text-slate-500
            "
          >
            There's a place for you here.
            <span className="mx-2 text-[#AF3800]">•</span>
            Global Crossfire Church UK
          </p>
        </div>
      </section>

      {/* Standalone Success Dialog */}
      <AnimatePresence>
        {success && (
          <motion.div
            key="success-dialog"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="
              fixed inset-0 z-[100]
              flex items-center justify-center
              overflow-y-auto
              bg-slate-950/65
              px-4 py-6
              backdrop-blur-md
            "
            role="presentation"
          >
            {/* Dialog */}
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={{
                duration: 0.35,
                ease: "easeOut",
              }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="success-dialog-title"
              aria-describedby="success-dialog-description"
              className="
                relative my-auto w-full max-w-lg
                overflow-hidden rounded-[2rem]
                border border-white/70
                bg-white shadow-2xl
              "
            >
              {/* Decorative top accent */}
              <div className="h-2 w-full bg-[#AF3800]" />

              <div className="relative px-6 py-9 sm:px-10 sm:py-11">

                {/* Decorative background */}
                <div
                  className="
                    pointer-events-none absolute
                    -right-12 -top-12 h-48 w-48
                    rounded-full bg-[#AF3800]/[0.06] blur-3xl
                  "
                />

                <div className="relative text-center">

                  {/* Success icon */}
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{
                      delay: 0.15,
                      type: "spring",
                      stiffness: 180,
                      damping: 14,
                    }}
                    className="
                      mx-auto mb-6 flex h-20 w-20
                      items-center justify-center
                      rounded-full bg-[#AF3800]/10
                      ring-8 ring-[#AF3800]/[0.04]
                    "
                  >
                    <CheckCircle2
                      className="h-10 w-10 text-[#AF3800]"
                      strokeWidth={1.8}
                    />
                  </motion.div>

                  {/* Eyebrow */}
                  <div className="
                    mb-3 flex items-center
                    justify-center gap-2
                  ">
                    <p className="
                      text-[10px] font-black uppercase
                      tracking-[.25em] text-[#AF3800]
                    ">
                      You're always welcome here
                    </p>
                  </div>

                  {/* Heading */}
                  <h2
                    id="success-dialog-title"
                    className="
                      text-3xl font-black
                      tracking-tight text-slate-900
                      sm:text-4xl
                    "
                  >
                    Thank You!
                  </h2>

                  <p className="
                    mt-2 text-lg font-semibold
                    text-[#AF3800]
                  ">
                    We're so glad you're here.
                  </p>

                  {/* Main message */}
                  <p
                    id="success-dialog-description"
                    className="
                      mx-auto mt-5 max-w-sm
                      text-sm leading-7 text-slate-600
                      sm:text-base
                    "
                  >
                    Thank you for taking a moment to connect
                    with us. It was a joy having you with us,
                    and we're genuinely grateful that you
                    shared a little about yourself.
                  </p>

                  {/* Personal welcome */}
                  <div className="
                    mt-7 rounded-2xl
                    border border-[#AF3800]/10
                    bg-[#fff8f3] p-5 text-left
                  ">
                    <div className="flex items-start gap-3">
                      <div className="
                        flex h-10 w-10 shrink-0
                        items-center justify-center
                        rounded-xl bg-[#AF3800]/10
                      ">
                        <Heart
                          className="
                            h-5 w-5 fill-[#AF3800]/10
                            text-[#AF3800]
                          "
                        />
                      </div>

                      <div>
                        <p className="
                          font-bold text-slate-800
                        ">
                          There's a place for you here.
                        </p>

                        <p className="
                          mt-1 text-sm leading-6
                          text-slate-600
                        ">
                          We hope you felt at home, experienced
                          God's love, and found something
                          special in our time together. You're
                          always welcome to worship and grow
                          with us.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Closing message */}
                  <p className="
                    mt-6 text-sm font-semibold
                    leading-6 text-slate-700
                  ">
                    We can't wait to welcome you again!
                  </p>

                  <p className="
                    mt-1 text-xs leading-6
                    text-slate-500
                  ">
                    May God's love, peace and blessings
                    go with you.
                  </p>

                  {/* Main action */}
                  <Link
                    href="/"
                    className="
                      mt-8 flex h-14 w-full
                      items-center justify-center
                      gap-2 rounded-xl
                      bg-[#AF3800] px-6
                      text-sm font-bold text-white
                      shadow-lg shadow-[#AF3800]/20
                      transition-all duration-300
                      hover:-translate-y-0.5
                      hover:bg-[#912f04]
                      hover:shadow-xl
                      focus-visible:outline-none
                      focus-visible:ring-2
                      focus-visible:ring-[#AF3800]
                      focus-visible:ring-offset-2
                    "
                  >
                    Return to Homepage
                    <ArrowRight className="h-5 w-5" />
                  </Link>

                  <p className="
                    mt-5 text-[11px] font-semibold
                    tracking-wide text-slate-400
                  ">
                    WITH LOVE, GLOBAL CROSSFIRE CHURCH UK
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
