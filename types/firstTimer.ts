export interface FirstTimerEntry {
  _id: string;
  firstName?: string;
  surname?: string;
  fullname?: string;
  email?: string;
  phone?: string;
  address?: string;
  postcode?: string;
  postCode?: string;
  source?: string;
  isInvited?: boolean;
  invitee?: string;
  visitDate?: string | Date;
  status: "pending" | "treated";
  treatedAt?: string | Date | null;
  treatedBy?: {
    _id?: string;
    fname?: string;
    lname?: string;
    email?: string;
    role?: string;
  } | null;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}