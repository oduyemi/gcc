import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "@/utils/db";
import FirstTimer, {
  type FirstTimerSource,
} from "@/models/firstTimer.model";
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
] as const satisfies readonly FirstTimerSource[];

function isValidSource(value: string): value is FirstTimerSource {
  return VALID_SOURCES.some((source) => source === value);
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const body = await request.json();

    const firstName = String(body.firstName ?? "").trim();
    const surname = String(body.surname ?? "").trim();
    const address = String(body.address ?? "").trim();
    const postcode = String(body.postCode ?? "").trim();
    const phone = String(body.mobileNumber ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const sourceInput = String(body.howDidYouHear ?? "").trim();

    const invitationStatus = String(body.wasInvited ?? "").toLowerCase();
    const isInvited = invitationStatus === "yes";
    const invitee = String(body.invitedBy ?? "").trim();

    // Required fields, excluding the alternative contact methods.
    if (
      !firstName ||
      !surname ||
      !address ||
      !postcode ||
      !sourceInput
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide all required fields.",
        },
        { status: 400 }
      );
    }

    // At least one contact method is required.
    if (!phone && !email) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Please provide either a phone number or an email address so we can contact you.",
        },
        { status: 400 }
      );
    }

    // Validate email only when supplied.
    if (email && !/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide a valid email address.",
        },
        { status: 400 }
      );
    }

    // Validate source.
    if (!isValidSource(sourceInput)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid referral source.",
        },
        { status: 400 }
      );
    }

    const source: FirstTimerSource = sourceInput;

    // Validate invitation status.
    if (!["yes", "no"].includes(invitationStatus)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please specify whether you were invited.",
        },
        { status: 400 }
      );
    }

    if (isInvited && !invitee) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide the name of the person who invited you.",
        },
        { status: 400 }
      );
    }

    // Validate date.
    const date = String(body.date ?? "").trim();

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide a valid first-contact date.",
        },
        { status: 400 }
      );
    }

    const visitDate = new Date(`${date}T00:00:00.000Z`);

    if (
      Number.isNaN(visitDate.getTime()) ||
      visitDate.toISOString().slice(0, 10) !== date
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide a valid first-contact date.",
        },
        { status: 400 }
      );
    }

    const followUpEmail = process.env.FOLLOW_UP_TEAM_EMAIL;

    if (!followUpEmail?.trim()) {
      console.error("FOLLOW_UP_TEAM_EMAIL is not configured.");

      return NextResponse.json(
        {
          success: false,
          message:
            "Registration is temporarily unavailable. Please try again later.",
        },
        { status: 500 }
      );
    }

    // Check for duplicate submissions using whichever contact
    // method the visitor supplied, together with the visit date.
    const contactConditions = [];

    if (email) {
      contactConditions.push({ email });
    }

    if (phone) {
      contactConditions.push({ phone });
    }

    const existingFirstTimer = await FirstTimer.findOne({
      visitDate,
      $or: contactConditions,
    });

    if (existingFirstTimer) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Your details have already been submitted for this date.",
        },
        { status: 409 }
      );
    }

    const firstTimer = await FirstTimer.create({
      firstName,
      surname,
      address,
      postcode,
      phone: phone || undefined,
      email: email || undefined,
      source,
      isInvited,
      invitee: isInvited ? invitee : undefined,
      visitDate,
      status: "pending",
      treatedAt: null,
      treatedBy: null,
    });

    let notificationSent = false;

    try {
      await sendFollowUpMailNotification(followUpEmail, {
        id: String(firstTimer._id),
        fullname: `${firstTimer.firstName} ${firstTimer.surname}`,
        address: firstTimer.address,
        postcode: firstTimer.postcode,
        phone: firstTimer.phone || "",
        email: firstTimer.email || "",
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
          firstName: firstTimer.firstName,
          surname: firstTimer.surname,
          email: firstTimer.email || "",
          phone: firstTimer.phone || "",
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
