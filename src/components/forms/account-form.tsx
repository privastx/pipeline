"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { createAccount } from "@/actions/accounts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { accountFormSchema, type AccountFormValues } from "@/schemas/account";

export function AccountForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<AccountFormValues>({
    resolver: zodResolver(accountFormSchema),
  });

  const onSubmit = async (data: AccountFormValues) => {
    const result = await createAccount(data);
    if (result.success) {
      reset();
      router.refresh();
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <Input {...register("name")} placeholder="Company Name" />
        {errors.name && (
          <p className="text-sm text-destructive mt-1">{errors.name.message}</p>
        )}
      </div>
      <div>
        <Input {...register("website")} placeholder="Website (optional)" />
        {errors.website && (
          <p className="text-sm text-destructive mt-1">
            {errors.website.message}
          </p>
        )}
      </div>
      <div>
        <Input {...register("industry")} placeholder="Industry (optional)" />
        {errors.industry && (
          <p className="text-sm text-destructive mt-1">
            {errors.industry.message}
          </p>
        )}
      </div>
      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Saving..." : "Save Account"}
      </Button>
    </form>
  );
}
