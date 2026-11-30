"use client";
import { useCallback, useEffect, useState } from "react";
import { AdminList } from "@/components/admin/administrators/List";
import { AdminQuickActions } from "@/components/admin/administrators/QuickActions";
import { AdminStats } from "@/components/admin/administrators/Stats";
import { CreateAdminDialog } from "@/components/admin/dialog/CreateAdmin";
import { RemoveAdminDialog } from "@/components/admin/dialog/RemoveAdmin";
import { AdminUser } from "@/types/admin";

export default function Users() {
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [removeOpen, setRemoveOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedAdmin, setSelectedAdmin] =
    useState<AdminUser | null>(null);

  /**
   * Fetch administrators
   */
  const fetchAdmins = useCallback(async () => {
    try {
      setLoading(true);

      const res = await fetch("/api/admin", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.error || "Failed to fetch administrators."
        );
      }

      setAdmins(Array.isArray(data) ? data : data.admins || []);
    } catch (error) {
      console.error("FETCH ADMINS ERROR:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Initial load
   */
  useEffect(() => {
    fetchAdmins();
  }, [fetchAdmins]);

  return (
    <>
      {/* Statistics */}
      <AdminStats admins={admins} />

      {/* Main Content */}
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <AdminList
            admins={admins}
            loading={loading}
            onRemove={(admin) => {
              setSelectedAdmin(admin);
              setRemoveOpen(true);
            }}
          />
        </div>

        <AdminQuickActions />
      </div>

      {/* Create Administrator */}
      <CreateAdminDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSuccess={fetchAdmins}
      />

      {/* Remove Administrator */}
      <RemoveAdminDialog
        admin={selectedAdmin}
        open={removeOpen}
        onOpenChange={setRemoveOpen}
        onSuccess={() => {
          fetchAdmins();
          setSelectedAdmin(null);
        }}
      />
    </>
  );
}
