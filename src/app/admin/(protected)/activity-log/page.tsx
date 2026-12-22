import { requireAdmin } from "@/lib/admin-auth";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, SectionTag } from "@/components/ui";
import type { ActivityLog } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminActivityLogPage() {
  await requireAdmin();
  const supabase = await createClient();

  const { data } = await supabase
    .from("activity_log")
    .select("id, admin_email, action, entity, entity_id, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  const logs = (data ?? []) as ActivityLog[];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <SectionTag>Audit Trail</SectionTag>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold italic uppercase text-brand-black">
          Activity <span className="text-brand-red">Log</span>
        </h1>
        <p className="text-sm text-brand-muted">
          Latest 100 admin actions across cars, rental requests, enquiries, settings, and
          team access.
        </p>
      </div>

      {logs.length === 0 ? (
        <Card surface="white" className="p-10 text-center text-sm text-brand-muted">
          No activity recorded yet.
        </Card>
      ) : (
        <Card surface="white" accentTop>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-brand-gray text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  <tr>
                    <th className="px-4 py-3">Time</th>
                    <th className="px-4 py-3">Admin</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Entity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-gray-border">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-brand-gray/50">
                      <td className="px-4 py-3 text-xs text-brand-muted whitespace-nowrap">
                        {new Date(log.created_at).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 font-medium text-brand-black whitespace-nowrap">
                        {log.admin_email}
                      </td>
                      <td className="px-4 py-3 text-brand-black">{log.action}</td>
                      <td className="px-4 py-3">
                        <span className="clip-slant-sm bg-brand-gray px-2 py-0.5 font-display text-xs font-bold italic uppercase text-brand-black">
                          {log.entity}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
