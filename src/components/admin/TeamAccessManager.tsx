"use client";

import React, { useState, useTransition } from "react";
import { Shield, Trash2, UserPlus } from "lucide-react";
import {
  addTeamMemberAction,
  removeTeamMemberAction,
  updateTeamMemberRoleAction,
} from "@/app/admin/(protected)/team/actions";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  Input,
  Modal,
  SectionTag,
  Select,
  useToast,
} from "@/components/ui";
import type { AdminRole, AdminUser } from "@/types/database";

export interface TeamAccessManagerProps {
  currentAdminEmail: string;
  members: AdminUser[];
}

/**
 * Super Admin interface for adding, updating roles, and removing Gmail admin accounts.
 */
export function TeamAccessManager({
  currentAdminEmail,
  members,
}: TeamAccessManagerProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AdminRole>("staff");
  const [emailError, setEmailError] = useState<string | undefined>();
  const [memberToDelete, setMemberToDelete] = useState<AdminUser | null>(null);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = email.trim().toLowerCase();

    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailError("Please enter a valid Gmail or Google account email.");
      return;
    }

    setEmailError(undefined);
    startTransition(async () => {
      const result = await addTeamMemberAction({ email: trimmed, role });
      if (!result.ok) {
        setEmailError(result.error);
        toast({
          variant: "error",
          title: "Could not add member",
          description: result.error,
        });
        return;
      }

      setEmail("");
      setRole("staff");
      toast({
        variant: "success",
        title: "Team member added",
        description: `${trimmed} now has ${role === "super_admin" ? "Super Admin" : "Staff"} access.`,
      });
    });
  }

  function handleRoleChange(member: AdminUser, nextRole: AdminRole) {
    startTransition(async () => {
      const result = await updateTeamMemberRoleAction({ id: member.id, role: nextRole });
      if (!result.ok) {
        toast({
          variant: "error",
          title: "Role update blocked",
          description: result.error,
        });
        return;
      }
      toast({
        variant: "success",
        title: "Role updated",
        description: `${member.email} is now ${nextRole === "super_admin" ? "Super Admin" : "Staff"}.`,
      });
    });
  }

  function confirmDelete() {
    if (!memberToDelete) return;
    const target = memberToDelete;

    startTransition(async () => {
      const result = await removeTeamMemberAction(target.id);
      setMemberToDelete(null);

      if (!result.ok) {
        toast({
          variant: "error",
          title: "Removal failed",
          description: result.error,
        });
        return;
      }

      toast({
        variant: "success",
        title: "Access revoked",
        description: `${target.email} was removed from the allowlist.`,
      });
    });
  }

  return (
    <div className="space-y-6">
      {/* Add member card */}
      <Card surface="white" accentTop>
        <CardHeader>
          <SectionTag tone="red">Add Approved Gmail</SectionTag>
          <h2 className="mt-2 font-display text-2xl font-bold italic uppercase text-brand-black">
            Invite Team Member
          </h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
            <div className="md:col-span-6">
              <Input
                label="Google / Gmail Address"
                type="email"
                required
                placeholder="staff.member@gmail.com"
                value={email}
                error={emailError}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError(undefined);
                }}
              />
            </div>
            <div className="md:col-span-3">
              <Select
                label="Role"
                value={role}
                onChange={(e) => setRole(e.target.value as AdminRole)}
                options={[
                  { value: "staff", label: "Staff" },
                  { value: "super_admin", label: "Super Admin" },
                ]}
              />
            </div>
            <div className="md:col-span-3">
              <Button
                type="submit"
                variant="primary"
                size="md"
                fullWidth
                isLoading={isPending}
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                Add Member
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Members table */}
      <Card surface="white">
        <CardHeader className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-gray-border">
          <div>
            <SectionTag>Authorized Accounts</SectionTag>
            <p className="mt-1 text-xs text-brand-muted">
              Only Gmail accounts listed below can sign in to /admin.
            </p>
          </div>
          <span className="font-display text-sm font-bold italic uppercase text-brand-black">
            {members.length} {members.length === 1 ? "Member" : "Members"}
          </span>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-brand-gray text-xs font-semibold uppercase tracking-wider text-brand-muted">
                <tr>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Added By</th>
                  <th className="px-5 py-3">Added On</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-gray-border">
                {members.map((member) => {
                  const isSelf = member.email === currentAdminEmail;

                  return (
                    <tr key={member.id} className="hover:bg-brand-gray/50">
                      <td className="px-5 py-3.5 font-medium text-brand-black">
                        <div className="flex items-center gap-2">
                          <span>{member.email}</span>
                          {isSelf && (
                            <span className="clip-slant-sm bg-brand-black px-2 py-0.5 font-display text-[10px] font-bold italic uppercase text-brand-white">
                              You
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <select
                          aria-label={`Role for ${member.email}`}
                          value={member.role}
                          disabled={isPending || isSelf}
                          onChange={(e) =>
                            handleRoleChange(member, e.target.value as AdminRole)
                          }
                          className="border border-brand-black/20 bg-brand-white px-2.5 py-1.5 text-xs font-semibold text-brand-black disabled:opacity-60"
                        >
                          <option value="staff">Staff</option>
                          <option value="super_admin">Super Admin</option>
                        </select>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-brand-muted">
                        {member.added_by || "—"}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-brand-muted">
                        {new Date(member.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          disabled={isPending || isSelf}
                          onClick={() => setMemberToDelete(member)}
                          title={
                            isSelf
                              ? "You cannot remove your own account"
                              : `Remove ${member.email}`
                          }
                          className="inline-flex items-center gap-1 border border-brand-black/20 px-2.5 py-1.5 text-xs font-semibold text-brand-black hover:border-brand-red hover:bg-brand-red hover:text-brand-white transition-colors disabled:pointer-events-none disabled:opacity-40"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Remove
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Role Legend */}
      <div className="flex items-start gap-2.5 text-xs text-brand-muted">
        <Shield className="mt-0.5 h-4 w-4 shrink-0 text-brand-red" aria-hidden="true" />
        <p>
          <strong className="text-brand-black">Super Admin</strong> can manage Team Access in
          addition to cars, requests, enquiries, and site settings.{" "}
          <strong className="text-brand-black">Staff</strong> cannot view or open Team Access.
        </p>
      </div>

      {/* Confirmation Modal */}
      <Modal
        isOpen={Boolean(memberToDelete)}
        onClose={() => setMemberToDelete(null)}
        title="Revoke Admin Access"
        description="This immediately blocks this Gmail account from signing in to /admin."
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMemberToDelete(null)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              isLoading={isPending}
              onClick={confirmDelete}
            >
              Remove Access
            </Button>
          </>
        }
      >
        <p className="text-sm text-brand-black">
          Remove <strong>{memberToDelete?.email}</strong> from S&amp;H Auto Finder admin
          access?
        </p>
      </Modal>
    </div>
  );
}
