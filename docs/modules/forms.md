# Module: Forms

Implements form handling with React Hook Form and Zod validation.

## What This Module Provides

- React Hook Form setup with Zod resolver
- Reusable form components with validation
- Zod schema definitions for forms
- Error display patterns
- Async form submission handling
- Form loading and disabled states

## Implementation Checklist

- [ ] Install React Hook Form and Zod
- [ ] Create Zod schemas for each form
- [ ] Set up React Hook Form with `@hookform/resolvers/zod`
- [ ] Create form components with validation
- [ ] Add error display and loading states
- [ ] Implement async submission with server actions

## Key Files Created

```
src/
├── schemas/
│   ├── auth.ts            # Login/register Zod schemas
│   ├── account.ts         # Account form schema
│   ├── contact.ts         # Contact form schema
│   ├── opportunity.ts     # Opportunity form schema
│   └── activity.ts        # Activity form schema
└── components/
    └── forms/
        ├── login-form.tsx
        ├── register-form.tsx
        ├── account-form.tsx
        ├── contact-form.tsx
        ├── opportunity-form.tsx
        └── activity-form.tsx
```

## Dependencies

```bash
npm install @hookform/resolvers/zod react-hook-form zod
```

## Schema Example

```ts
// src/schemas/account.ts
import { z } from "zod";

export const accountFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  website: z.string().url("Invalid URL").optional().or(z.literal("")),
  industry: z.string().optional(),
});

export type AccountFormValues = z.infer<typeof accountFormSchema>;
```

## Form Component Example

```tsx
// src/components/forms/account-form.tsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { accountFormSchema, type AccountFormValues } from "@/schemas/account";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createAccount } from "@/actions/accounts";

export function AccountForm({ onSuccess }: { onSuccess?: () => void }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AccountFormValues>({
    resolver: zodResolver(accountFormSchema),
  });

  const onSubmit = async (data: AccountFormValues) => {
    await createAccount(data);
    onSuccess?.();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <Input {...register("name")} placeholder="Company Name" />
        {errors.name && (
          <p className="text-sm text-destructive">{errors.name.message}</p>
        )}
      </div>
      <div>
        <Input {...register("website")} placeholder="Website" />
        {errors.website && (
          <p className="text-sm text-destructive">{errors.website.message}</p>
        )}
      </div>
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : "Save"}
      </Button>
    </form>
  );
}
```

## Notes

- Keep Zod schemas in `src/schemas/`, not inline in components
- Use `z.infer` to derive TypeScript types from schemas
- Always show loading and disabled states during submission
- Handle async errors and display them to the user
- For server actions, return `{ success: boolean, error?: string, data?: T }` pattern
