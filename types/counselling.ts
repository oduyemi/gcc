export interface CounsellingEntry {
    _id: string;
    fullname: string;
    email: string;
    phone: string;
    support: string;
    status: "pending" | "treated";
    treatedAt?: string;
    treatedBy?: {
      _id: string;
      fname: string;
      lname: string;
      role: string;
    };
    createdAt: string;
    updatedAt?: string;
}

export type CounsellingStatus = "pending" | "treated";

export interface CounsellingEntry {
  _id: string;
  fullname: string;
  email: string;
  phone: string;
  support: string;
  status: CounsellingStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface CounsellingApiResponse {
  success: boolean;
  message?: string;
  count?: number;
  data?: CounsellingEntry[];
  updatedAt?: string;
}