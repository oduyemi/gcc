import ProfileSettings from "@/components/admin/profile/ProfileSettings";
import { UserRound } from "lucide-react";


export default function AdminProfile() {
  return (
    <div className="min-h-full space-y-7">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <UserRound size={15} />
            <span>Administration</span>
            <span>/</span>
            <span className="text-slate-300">Profile</span>
          </div>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white">
            My Profile
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Manage your personal information and account security.
          </p>
        </div>
      </div>

      <ProfileSettings />
    </div>
  );
}
