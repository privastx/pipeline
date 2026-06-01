"use client";
import { Edit, Save, Trash2, X } from "lucide-react";
import { useState } from "react";

import {
  deleteContact,
  getContactsByAccountId,
  updateContact,
} from "@/actions/contacts";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface AccountDetailContactsProps {
  contacts: Array<{
    id: string;
    accountId: string | null;
    firstName: string | null;
    lastName: string | null;
    jobTitle: string | null;
    email: string | null;
    mobilePhone: string | null;
    businessPhone: string | null;
    createdAt: Date | null;
  }>;
  accountId: string;
}

export function AccountDetailContacts({
  contacts,
  accountId,
}: AccountDetailContactsProps) {
  const [localContacts, setLocalContacts] = useState(contacts);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    firstName: "",
    lastName: "",
    jobTitle: "",
    email: "",
    mobilePhone: "",
    businessPhone: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleStartEdit = (contact: (typeof contacts)[0]) => {
    setEditingId(contact.id);
    setEditForm({
      firstName: contact.firstName || "",
      lastName: contact.lastName || "",
      jobTitle: contact.jobTitle || "",
      email: contact.email || "",
      mobilePhone: contact.mobilePhone || "",
      businessPhone: contact.businessPhone || "",
    });
  };

  const handleSave = async (contactId: string) => {
    setIsSubmitting(true);
    const result = await updateContact(contactId, {
      accountId,
      firstName: editForm.firstName || undefined,
      lastName: editForm.lastName || undefined,
      jobTitle: editForm.jobTitle || undefined,
      email: editForm.email || undefined,
      mobilePhone: editForm.mobilePhone || undefined,
      businessPhone: editForm.businessPhone || undefined,
    });
    if (result.success) {
      setLocalContacts(await getContactsByAccountId(accountId));
      setEditingId(null);
    }
    setIsSubmitting(false);
  };

  const handleDelete = async (contactId: string) => {
    setIsSubmitting(true);
    const result = await deleteContact(contactId);
    if (result.success) {
      setLocalContacts(await getContactsByAccountId(accountId));
      setEditingId(null);
    }
    setIsSubmitting(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Contacts ({localContacts.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {localContacts.length === 0 ? (
          <EmptyState
            title="No contacts for this account"
            description="Contacts linked to this account will appear here."
          />
        ) : (
          <div className="space-y-3">
            {localContacts.map((contact) => (
              <div
                key={contact.id}
                className="flex items-center justify-between p-3 rounded-md border"
              >
                {editingId === contact.id ? (
                  <div className="flex-1 grid gap-3 md:grid-cols-2">
                    <Input
                      value={editForm.firstName}
                      onChange={(e) =>
                        setEditForm({ ...editForm, firstName: e.target.value })
                      }
                      placeholder="First Name"
                    />
                    <Input
                      value={editForm.lastName}
                      onChange={(e) =>
                        setEditForm({ ...editForm, lastName: e.target.value })
                      }
                      placeholder="Last Name"
                    />
                    <Input
                      value={editForm.jobTitle}
                      onChange={(e) =>
                        setEditForm({ ...editForm, jobTitle: e.target.value })
                      }
                      placeholder="Job Title"
                    />
                    <Input
                      value={editForm.email}
                      onChange={(e) =>
                        setEditForm({ ...editForm, email: e.target.value })
                      }
                      placeholder="Email"
                    />
                    <Input
                      value={editForm.mobilePhone}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          mobilePhone: e.target.value,
                        })
                      }
                      placeholder="Mobile Phone"
                    />
                    <Input
                      value={editForm.businessPhone}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          businessPhone: e.target.value,
                        })
                      }
                      placeholder="Business Phone"
                    />
                    <div className="flex gap-2 md:col-span-2">
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(contact.id)}
                        disabled={isSubmitting}
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Delete
                      </Button>
                      <div className="flex gap-2 ml-auto">
                        <Button
                          size="sm"
                          onClick={() => handleSave(contact.id)}
                          disabled={isSubmitting}
                        >
                          <Save className="h-4 w-4 mr-1" />
                          Save
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setEditingId(null)}
                        >
                          <X className="h-4 w-4" />
                          Cancel
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex items-center justify-between">
                    <div>
                      <p className="font-medium">
                        {[contact.firstName, contact.lastName]
                          .filter(Boolean)
                          .join(" ") || "Unnamed Contact"}
                      </p>
                      {contact.jobTitle && (
                        <p className="text-sm text-muted-foreground">
                          {contact.jobTitle}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-x-4 text-sm text-muted-foreground">
                        {contact.email && <span>{contact.email}</span>}
                        {contact.mobilePhone && (
                          <span>{contact.mobilePhone}</span>
                        )}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleStartEdit(contact)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
