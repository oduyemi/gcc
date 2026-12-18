import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "@/utils/db";
import { getCurrentUser } from "@/utils/auth";
import FirstTimer from "@/models/firstTimer.model";

export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json(
        {
          success: false,
          message: "You are not authorized to access these records.",
        },
        { status: 401 }
      );
    }

    await dbConnect();
    const hasTreatedByPath = Boolean(
      FirstTimer.schema.path("treatedBy")
    );

    if (!hasTreatedByPath) {
      console.error(
        "FirstTimer runtime schema is missing treatedBy.",
        {
          modelName: FirstTimer.modelName,
          schemaPaths: Object.keys(FirstTimer.schema.paths),
        }
      );
    }

    const { searchParams } = request.nextUrl;
    const search = searchParams.get("search")?.trim() || "";
    const status = searchParams.get("status") || "";
    const filter: Record<string, unknown> = {};
    if (status && ["pending", "treated"].includes(status)) {
      filter.status = status;
    }

    if (search) {
      const escapedSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      const regex = new RegExp(escapedSearch, "i");

      filter.$or = [
        { firstName: regex },
        { surname: regex },
        { fullname: regex },     
        { email: regex },
        { phone: regex },
        { postcode: regex },
      ];
    }

    let query = FirstTimer.find(filter);
    if (hasTreatedByPath) {
      query = query.populate("treatedBy", "fname lname email role");
    }

    const firstTimers = await query
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(
      {
        success: true,
        message: firstTimers.length
          ? "First-timer records retrieved successfully."
          : "No first-timer records found.",
        entries: firstTimers,
        total: firstTimers.length,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  } catch (error) {
    console.error("Get first-timers error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          "We couldn't retrieve the visitor records at this time. Please try again.",
      },
      { status: 500 }
    );
  }
}
