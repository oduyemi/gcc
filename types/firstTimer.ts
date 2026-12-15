
export type FirstTimerStatus = "pending" | "treated";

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

export interface FirstTimerTreatedBy {
  _id: string;
  fname: string;
  lname: string;
  email?: string;
  role?: string;
}

export interface FirstTimerEntry {
  _id: string;
  fullname: string;
  address: string;
  postcode: string;
  phone: string;
  email: string;
  source: FirstTimerSource;
  isInvited: boolean;
  invitee?: string;
  visitDate: string;
  status: FirstTimerStatus;
  treatedAt?: string | null;
  treatedBy?: FirstTimerTreatedBy | null;
  createdAt: string;
  updatedAt?: string;
}
