"use client";
import { Edit, Plus, Save, X } from "lucide-react";
import { useState } from "react";

import { updateAccount } from "@/actions/accounts";
import { createContact } from "@/actions/contacts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface AccountDetailClientProps {
  account: {
    id: string;
    name: string;
    website: string | null;
    industry: string | null;
    createdAt: string;
  };
  initialContacts: Array<{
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
}

export function AccountDetailClient({ account }: AccountDetailClientProps) {
  const [showContactForm, setShowContactForm] = useState(false);
  const [showEditAccount, setShowEditAccount] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [accountForm, setAccountForm] = useState({
    name: account.name,
    website: account.website || "",
    industry: account.industry || "",
  });

  const [contactForm, setContactForm] = useState({
    firstName: "",
    lastName: "",
    jobTitle: "",
    email: "",
    mobilePhone: "",
    businessPhone: "",
  });

  const handleAddContact = async () => {
    if (!contactForm.firstName && !contactForm.lastName) return;
    setIsSubmitting(true);
    const result = await createContact({
      accountId: account.id,
      firstName: contactForm.firstName || undefined,
      lastName: contactForm.lastName || undefined,
      jobTitle: contactForm.jobTitle || undefined,
      email: contactForm.email || undefined,
      mobilePhone: contactForm.mobilePhone || undefined,
      businessPhone: contactForm.businessPhone || undefined,
    });
    if (result.success) {
      setShowContactForm(false);
      setContactForm({
        firstName: "",
        lastName: "",
        jobTitle: "",
        email: "",
        mobilePhone: "",
        businessPhone: "",
      });
      window.location.reload();
    }
    setIsSubmitting(false);
  };

  const handleSaveAccount = async () => {
    setIsSubmitting(true);
    await updateAccount(account.id, accountForm);
    setShowEditAccount(false);
    setIsSubmitting(false);
    window.location.reload();
  };

  return (
    <div className="relative flex items-center gap-2">
      {showEditAccount ? (
        <div className="flex items-center gap-2">
          <Input
            value={accountForm.name}
            onChange={(e) =>
              setAccountForm({ ...accountForm, name: e.target.value })
            }
            placeholder="Company Name"
            className="w-40"
          />
          <Input
            value={accountForm.website}
            onChange={(e) =>
              setAccountForm({ ...accountForm, website: e.target.value })
            }
            placeholder="Website"
            className="w-40"
          />
          <Input
            value={accountForm.industry}
            onChange={(e) =>
              setAccountForm({ ...accountForm, industry: e.target.value })
            }
            placeholder="Industry"
            className="w-32"
          />
          <Button size="sm" onClick={handleSaveAccount} disabled={isSubmitting}>
            <Save className="h-4 w-4 mr-1" />
            Save
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setShowEditAccount(false);
              setAccountForm({
                name: account.name,
                website: account.website || "",
                industry: account.industry || "",
              });
            }}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowEditAccount(true)}
        >
          <Edit className="h-4 w-4 mr-1" />
          Edit Account
        </Button>
      )}

      <Button
        variant="outline"
        onClick={() => setShowContactForm(!showContactForm)}
      >
        <Plus className="h-4 w-4 mr-2" />
        {showContactForm ? "Hide Form" : "Add Contact"}
      </Button>

      {showContactForm && (
        <Card className="absolute top-16 right-0 z-10 w-96 shadow-lg">
          <CardHeader>
            <CardTitle>New Contact</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Input
                  value={contactForm.firstName}
                  onChange={(e) =>
                    setContactForm({
                      ...contactForm,
                      firstName: e.target.value,
                    })
                  }
                  placeholder="First Name"
                />
              </div>
              <div>
                <Input
                  value={contactForm.lastName}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, lastName: e.target.value })
                  }
                  placeholder="Last Name"
                />
              </div>
              <div>
                <Input
                  value={contactForm.jobTitle}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, jobTitle: e.target.value })
                  }
                  placeholder="Job Title"
                />
              </div>
              <div>
                <Input
                  value={contactForm.email}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, email: e.target.value })
                  }
                  placeholder="Email"
                />
              </div>
              <div>
                <Input
                  value={contactForm.mobilePhone}
                  onChange={(e) =>
                    setContactForm({
                      ...contactForm,
                      mobilePhone: e.target.value,
                    })
                  }
                  placeholder="Mobile Phone"
                />
              </div>
              <div>
                <Input
                  value={contactForm.businessPhone}
                  onChange={(e) =>
                    setContactForm({
                      ...contactForm,
                      businessPhone: e.target.value,
                    })
                  }
                  placeholder="Business Phone"
                />
              </div>
            </div>
            <Button onClick={handleAddContact} disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Save Contact"}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
