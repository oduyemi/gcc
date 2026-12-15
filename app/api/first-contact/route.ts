import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "@/utils/db";
import FirstTimer from "@/models/firstTimer.model";
import { sendFollowUpMailNotification } from "@/helper/sendFollowUpMailNotification";

const VALID_SOURCES = [
  "Friend or Family",
  "Church Member",
  "Social Media",
  "Church Website",
  "Google Search",
  "Community Event",
  "Church Outreach",
  "Walk-in",
  "Other",
] as const;

export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const body = await request.json();

    const fullname = String(body.name ?? "").trim();
    const address = String(body.address ?? "").trim();
    const postcode = String(body.postCode ?? "").trim();
    const phone = String(body.mobileNumber ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const source = String(body.howDidYouHear ?? "").trim();

    const invitationStatus = String(body.wasInvited ?? "").toLowerCase();
    const isInvited = invitationStatus === "yes";
    const invitee = String(body.invitedBy ?? "").trim();

    if (!fullname || !address || !postcode || !phone || !email || !source) {
      return NextResponse.json(
        { message: "Please provide all required fields." },
        { status: 400 }
      );
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json(
        { message: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    if (!VALID_SOURCES.includes(source as (typeof VALID_SOURCES)[number])) {
      return NextResponse.json(
        { message: "Invalid referral source." },
        { status: 400 }
      );
    }

    if (!["yes", "no"].includes(invitationStatus)) {
      return NextResponse.json(
        { message: "Please specify whether you were invited." },
        { status: 400 }
      );
    }

    if (isInvited && !invitee) {
      return NextResponse.json(
        {
          message: "Please provide the name of the person who invited you.",
        },
        { status: 400 }
      );
    }

    const date = String(body.date ?? "").trim();

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json(
        { message: "Please provide a valid first-contact date." },
        { status: 400 }
      );
    }

    const visitDate = new Date(`${date}T00:00:00.000Z`);

    if (
      Number.isNaN(visitDate.getTime()) ||
      visitDate.toISOString().slice(0, 10) !== date
    ) {
      return NextResponse.json(
        { message: "Please provide a valid first-contact date." },
        { status: 400 }
      );
    }

    const followUpEmail = process.env.FOLLOW_UP_TEAM_EMAIL;

    if (!followUpEmail?.trim()) {
      console.error("FOLLOW_UP_TEAM_EMAIL is not configured.");

      return NextResponse.json(
        {
          message:
            "Registration is temporarily unavailable. Please try again later.",
        },
        { status: 500 }
      );
    }

    const existingFirstTimer = await FirstTimer.findOne({
      email,
      visitDate,
    });

    if (existingFirstTimer) {
      return NextResponse.json(
        {
          message:
            "Your details have already been submitted for this date.",
        },
        { status: 409 }
      );
    }

    const firstTimer = await FirstTimer.create({
      fullname,
      address,
      postcode,
      phone,
      email,
      source,
      isInvited,
      invitee: isInvited ? invitee : undefined,
      visitDate,

      // New registrations must never be marked as treated.
      status: "pending",
      treatedAt: null,
      treatedBy: null,
    });

    let notificationSent = false;

    try {
      await sendFollowUpMailNotification(followUpEmail, {
        id: String(firstTimer._id),
        fullname: firstTimer.fullname,
        address: firstTimer.address,
        postcode: firstTimer.postcode,
        phone: firstTimer.phone,
        email: firstTimer.email,
        source: firstTimer.source,
        isInvited: firstTimer.isInvited,
        invitee: firstTimer.invitee,
        visitDate: firstTimer.visitDate,
      });

      notificationSent = true;
    } catch (emailError) {
      console.error(
        "First-timer saved, but follow-up notification failed:",
        emailError
      );
    }

    return NextResponse.json(
      {
        success: true,
        message:
          "Your details have been submitted successfully. Thank you!",
        notificationSent,
        firstTimer: {
          id: String(firstTimer._id),
          fullname: firstTimer.fullname,
          email: firstTimer.email,
          status: firstTimer.status,
          treatedAt: firstTimer.treatedAt,
          treatedBy: firstTimer.treatedBy,
          visitDate: firstTimer.visitDate,
          createdAt: firstTimer.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("First-timer registration error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to submit your details. Please try again.",
      },
      { status: 500 }
    );
  }
}
