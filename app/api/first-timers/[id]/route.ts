import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { dbConnect } from "@/utils/db";
import { getCurrentUser } from "@/utils/auth";
import FirstTimer from "@/models/firstTimer.model";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const USER_POPULATE_FIELDS = "fname lname email role";

async function authorizeAdmin() {
  const currentUser = await getCurrentUser();

  if (!currentUser || currentUser.role !== "admin") {
    return {
      user: null,
      response: NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Admin access required.",
        },
        { status: 401 }
      ),
    };
  }

  return {
    user: currentUser,
    response: null,
  };
}

function hasTreatmentAuditFields() {
  return (
    !!FirstTimer.schema.path("treatedAt") &&
    !!FirstTimer.schema.path("treatedBy")
  );
}

function logMissingAuditFields() {
  console.error("FirstTimer runtime schema is missing treatment audit fields.", {
    modelName: FirstTimer.modelName,
    schemaPaths: Object.keys(FirstTimer.schema.paths),
    treatedAtExists: !!FirstTimer.schema.path("treatedAt"),
    treatedByExists: !!FirstTimer.schema.path("treatedBy"),
  });
}


export async function GET(
  _request: NextRequest,
  { params }: RouteContext
) {
  try {
    const auth = await authorizeAdmin();
    if (auth.response) return auth.response;

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid first-timer ID.",
        },
        { status: 400 }
      );
    }

    await dbConnect();
    if (!hasTreatmentAuditFields()) {
      logMissingAuditFields();
      return NextResponse.json(
        {
          success: false,
          message: "The first-timer model is not configured correctly.",
        },
        { status: 500 }
      );
    }

    const firstTimer = await FirstTimer.findById(id)
      .populate("treatedBy", USER_POPULATE_FIELDS)
      .lean();

    if (!firstTimer) {
      return NextResponse.json(
        {
          success: false,
          message: "First-timer not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "First-timer retrieved successfully.",
      firstTimer,
    });
  } catch (error) {
    console.error("Get first-timer error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve first-timer.",
      },
      { status: 500 }
    );
  }
}

// PATCH: Mark a first-timer as contacted or pending.
export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const auth = await authorizeAdmin();
    if (auth.response) return auth.response;

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid first-timer ID.",
        },
        { status: 400 }
      );
    }

    const body = await request.json();

    if (
      !body ||
      typeof body.status !== "string" ||
      !["pending", "treated"].includes(body.status)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Status must be either pending or treated.",
        },
        { status: 400 }
      );
    }

    await dbConnect();

    if (!hasTreatmentAuditFields()) {
      logMissingAuditFields();

      return NextResponse.json(
        {
          success: false,
          message:
            "The first-timer model is missing its treatment audit fields. Please restart the application and verify the model definition.",
        },
        { status: 500 }
      );
    }

    const updateData =
      body.status === "treated"
        ? {
            status: "treated" as const,
            treatedAt: new Date(),
            treatedBy: auth.user!._id,
          }
        : {
            status: "pending" as const,
            treatedAt: null,
            treatedBy: null,
          };

    const firstTimer = await FirstTimer.findByIdAndUpdate(
      id,
      {
        $set: updateData,
      },
      {
        new: true,
        runValidators: true,
      }
    ).populate("treatedBy", USER_POPULATE_FIELDS);

    if (!firstTimer) {
      return NextResponse.json(
        {
          success: false,
          message: "First-timer not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message:
        body.status === "treated"
          ? "First-timer marked as contacted successfully."
          : "First-timer marked as pending successfully.",
      firstTimer,
    });
  } catch (error) {
    console.error("Update first-timer error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update first-timer.",
      },
      { status: 500 }
    );
  }
}

// DELETE: Delete a first-timer.
export async function DELETE(
  _request: NextRequest,
  { params }: RouteContext
) {
  try {
    const auth = await authorizeAdmin();
    if (auth.response) return auth.response;

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid first-timer ID.",
        },
        { status: 400 }
      );
    }

    await dbConnect();

    const firstTimer = await FirstTimer.findByIdAndDelete(id);

    if (!firstTimer) {
      return NextResponse.json(
        {
          success: false,
          message: "First-timer not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "First-timer deleted successfully.",
    });
  } catch (error) {
    console.error("Delete first-timer error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to delete first-timer.",
      },
      { status: 500 }
    );
  }
}