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
  fullname: string;
  address: string;
  postcode: string;
  email: string;
  phone: string;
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
    fullname: {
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
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      index: true,
      lowercase: true,
      trim: true,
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

/**
 * Development safeguard:
 * Next.js hot reload can retain an older compiled Mongoose model.
 * If that cached model is missing the audit fields, discard it
 * and compile a fresh model using the current schema.
 */
const cachedFirstTimer = mongoose.models.FirstTimer as
  | mongoose.Model<IFirstTimer>
  | undefined;

const cachedSchemaHasAuditFields =
  !!cachedFirstTimer?.schema.path("treatedAt") &&
  !!cachedFirstTimer?.schema.path("treatedBy");

if (cachedFirstTimer && !cachedSchemaHasAuditFields) {
  mongoose.deleteModel("FirstTimer");
}

const FirstTimer =
  (mongoose.models.FirstTimer as
    | mongoose.Model<IFirstTimer>
    | undefined) ||
  mongoose.model<IFirstTimer>("FirstTimer", firstTimerSchema);

export default FirstTimer;