import mongoose, { Schema, Document, Types } from "mongoose";


export type FirstTimerSource =
  | "Friend or Family"
  | "Church Member"
  | "Social Media"
  | "Church Website"
  | "Google Search"
  | "Community Event"
  | "Church Outreach"
  | "Walk-in"
  | "Other";

export type FirstTimerStatus = "pending" | "treated";

export interface IFirstTimer extends Document {
  _id: Types.ObjectId;
  firstName: string;
  surname: string;
  address: string;
  postcode: string;
  email?: string;
  phone?: string;
  source: FirstTimerSource;
  isInvited: boolean;
  invitee?: string;
  visitDate: Date;
  status: FirstTimerStatus;
  treatedAt: Date | null;
  treatedBy: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const firstTimerSchema = new Schema<IFirstTimer>(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
    },

    surname: {
      type: String,
      required: true,
      trim: true,
    },

    address: {
      type: String,
      required: true,
      trim: true,
    },

    postcode: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    phone: {
      type: String,
      trim: true,
      default: undefined,
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: undefined,
      match: [
        /^\S+@\S+\.\S+$/,
        "Please use a valid email address",
      ],
    },

    source: {
      type: String,
      required: true,
      enum: [
        "Friend or Family",
        "Church Member",
        "Social Media",
        "Church Website",
        "Google Search",
        "Community Event",
        "Church Outreach",
        "Walk-in",
        "Other",
      ],
    },

    isInvited: {
      type: Boolean,
      required: true,
      default: false,
    },

    invitee: {
      type: String,
      trim: true,
      required: function () {
        return this.isInvited === true;
      },
    },

    visitDate: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "treated"],
      default: "pending",
    },

    treatedAt: {
      type: Date,
      default: null,
    },

    treatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// At least one contact method must be supplied.
firstTimerSchema.pre("validate", function () {
  const hasPhone = Boolean(this.phone?.trim());
  const hasEmail = Boolean(this.email?.trim());

  if (!hasPhone && !hasEmail) {
    this.invalidate(
      "phone",
      "Please provide either a phone number or an email address."
    );
  }
});

/**
 * Development safeguard:
 * Next.js hot reload can retain an older compiled Mongoose model.
 */
const cachedFirstTimer = mongoose.models.FirstTimer as
  | mongoose.Model<IFirstTimer>
  | undefined;

const cachedSchemaHasAuditFields =
  !!cachedFirstTimer?.schema.path("treatedAt") &&
  !!cachedFirstTimer?.schema.path("treatedBy");

const cachedSchemaHasNewNameFields =
  !!cachedFirstTimer?.schema.path("firstName") &&
  !!cachedFirstTimer?.schema.path("surname");

if (
  cachedFirstTimer &&
  (!cachedSchemaHasAuditFields || !cachedSchemaHasNewNameFields)
) {
  mongoose.deleteModel("FirstTimer");
}

const FirstTimer =
  (mongoose.models.FirstTimer as
    | mongoose.Model<IFirstTimer>
    | undefined) ||
  mongoose.model<IFirstTimer>("FirstTimer", firstTimerSchema);

export default FirstTimer;
