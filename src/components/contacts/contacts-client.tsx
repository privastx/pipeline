"use client";
import {
  Building2,
  Edit,
  Mail,
  Phone,
  Plus,
  Save,
  Trash2,
  User,
  X,
} from "lucide-react";
import { useState } from "react";

import {
  createContact,
  deleteContact,
  getContactsByAccountId,
  updateContact,
} from "@/actions/contacts";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { Account, Contact } from "@/db/schema";

interface AccountWithContacts {
  account: Account;
  contacts: Contact[];
}

interface ContactsPageClientProps {
  accountsWithContacts: AccountWithContacts[];
}

export function ContactsPageClient({
  accountsWithContacts,
}: ContactsPageClientProps) {
  const [localData, setLocalData] = useState(accountsWithContacts);
  const [addingContact, setAddingContact] = useState<string | null>(null);
  const [editingContact, setEditingContact] = useState<{
    accountId: string;
    contactId: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [addForm, setAddForm] = useState({
    firstName: "",
    lastName: "",
    jobTitle: "",
    email: "",
    mobilePhone: "",
    businessPhone: "",
  });

  const [editForm, setEditForm] = useState({
    firstName: "",
    lastName: "",
    jobTitle: "",
    email: "",
    mobilePhone: "",
    businessPhone: "",
  });

  const handleAddContact = async (accountId: string) => {
    if (!addForm.firstName && !addForm.lastName) return;
    setIsSubmitting(true);
    const result = await createContact({
      accountId,
      firstName: addForm.firstName || undefined,
      lastName: addForm.lastName || undefined,
      jobTitle: addForm.jobTitle || undefined,
      email: addForm.email || undefined,
      mobilePhone: addForm.mobilePhone || undefined,
      businessPhone: addForm.businessPhone || undefined,
    });
    if (result.success) {
      const contacts = await getContactsByAccountId(accountId);
      setLocalData((prev) =>
        prev.map((a) => (a.account.id === accountId ? { ...a, contacts } : a)),
      );
      setAddingContact(null);
      setAddForm({
        firstName: "",
        lastName: "",
        jobTitle: "",
        email: "",
        mobilePhone: "",
        businessPhone: "",
      });
    }
    setIsSubmitting(false);
  };

  const handleStartEdit = (contact: Contact, accountId: string) => {
    setEditingContact({ accountId, contactId: contact.id });
    setEditForm({
      firstName: contact.firstName || "",
      lastName: contact.lastName || "",
      jobTitle: contact.jobTitle || "",
      email: contact.email || "",
      mobilePhone: contact.mobilePhone || "",
      businessPhone: contact.businessPhone || "",
    });
  };

  const handleSaveEdit = async (contactId: string, accountId: string) => {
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
      const contacts = await getContactsByAccountId(accountId);
      setLocalData((prev) =>
        prev.map((a) => (a.account.id === accountId ? { ...a, contacts } : a)),
      );
      setEditingContact(null);
    }
    setIsSubmitting(false);
  };

  const handleDelete = async (contactId: string, accountId: string) => {
    setIsSubmitting(true);
    const result = await deleteContact(contactId);
    if (result.success) {
      const contacts = await getContactsByAccountId(accountId);
      setLocalData((prev) =>
        prev.map((a) => (a.account.id === accountId ? { ...a, contacts } : a)),
      );
      if (editingContact?.contactId === contactId) {
        setEditingContact(null);
      }
    }
    setIsSubmitting(false);
  };

  const allContacts = localData.flatMap((a) =>
    a.contacts.map((c) => ({ ...c, accountName: a.account.name })),
  );

  return (
    <div>
      {allContacts.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Contact List</CardTitle>
          </CardHeader>
          <CardContent>
            <EmptyState
              title="No contacts yet"
              description="Contacts linked to your accounts will appear here."
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {localData.map(({ account, contacts }) => (
            <Card key={account.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="h-5 w-5" />
                    {account.name}
                    <span className="text-sm font-normal text-muted-foreground">
                      ({contacts.length} contact
                      {contacts.length !== 1 ? "s" : ""})
                    </span>
                  </CardTitle>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setAddingContact(
                        addingContact === account.id ? null : account.id,
                      )
                    }
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    {addingContact === account.id ? "Cancel" : "Add Contact"}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {addingContact === account.id && (
                  <div className="mb-4 p-4 rounded-md border bg-muted/50 space-y-4">
                    <div className="grid gap-4 md:grid-cols-3">
                      <Input
                        value={addForm.firstName}
                        onChange={(e) =>
                          setAddForm({
                            ...addForm,
                            firstName: e.target.value,
                          })
                        }
                        placeholder="First Name"
                      />
                      <Input
                        value={addForm.lastName}
                        onChange={(e) =>
                          setAddForm({
                            ...addForm,
                            lastName: e.target.value,
                          })
                        }
                        placeholder="Last Name"
                      />
                      <Input
                        value={addForm.jobTitle}
                        onChange={(e) =>
                          setAddForm({
                            ...addForm,
                            jobTitle: e.target.value,
                          })
                        }
                        placeholder="Job Title"
                      />
                      <Input
                        value={addForm.email}
                        onChange={(e) =>
                          setAddForm({
                            ...addForm,
                            email: e.target.value,
                          })
                        }
                        placeholder="Email"
                      />
                      <Input
                        value={addForm.mobilePhone}
                        onChange={(e) =>
                          setAddForm({
                            ...addForm,
                            mobilePhone: e.target.value,
                          })
                        }
                        placeholder="Mobile Phone"
                      />
                      <Input
                        value={addForm.businessPhone}
                        onChange={(e) =>
                          setAddForm({
                            ...addForm,
                            businessPhone: e.target.value,
                          })
                        }
                        placeholder="Business Phone"
                      />
                    </div>
                    <Button
                      onClick={() => handleAddContact(account.id)}
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Saving..." : "Save Contact"}
                    </Button>
                  </div>
                )}
                <div className="space-y-3">
                  {contacts.map((contact) => (
                    <div
                      key={contact.id}
                      className="flex items-center justify-between p-3 rounded-md border"
                    >
                      {editingContact?.contactId === contact.id ? (
                        <div className="flex-1 grid gap-3 md:grid-cols-2">
                          <Input
                            value={editForm.firstName}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                firstName: e.target.value,
                              })
                            }
                            placeholder="First Name"
                          />
                          <Input
                            value={editForm.lastName}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                lastName: e.target.value,
                              })
                            }
                            placeholder="Last Name"
                          />
                          <Input
                            value={editForm.jobTitle}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                jobTitle: e.target.value,
                              })
                            }
                            placeholder="Job Title"
                          />
                          <Input
                            value={editForm.email}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                email: e.target.value,
                              })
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
                              onClick={() =>
                                handleDelete(contact.id, account.id)
                              }
                              disabled={isSubmitting}
                            >
                              <Trash2 className="h-4 w-4 mr-1" />
                              Delete
                            </Button>
                            <div className="flex gap-2 ml-auto">
                              <Button
                                size="sm"
                                onClick={() =>
                                  handleSaveEdit(contact.id, account.id)
                                }
                                disabled={isSubmitting}
                              >
                                <Save className="h-4 w-4 mr-1" />
                                Save
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setEditingContact(null)}
                              >
                                <X className="h-4 w-4" />
                                Cancel
                              </Button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start gap-3 flex-1">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                            <User className="h-5 w-5 text-muted-foreground" />
                          </div>
                          <div className="flex-1">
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
                            <div className="flex flex-col gap-0.5 mt-1">
                              {contact.email && (
                                <p className="text-sm text-muted-foreground flex items-center gap-1">
                                  <Mail className="h-3 w-3" />
                                  {contact.email}
                                </p>
                              )}
                              {contact.mobilePhone && (
                                <p className="text-sm text-muted-foreground flex items-center gap-1">
                                  <Phone className="h-3 w-3" />
                                  {contact.mobilePhone}
                                </p>
                              )}
                            </div>
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleStartEdit(contact, account.id)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
