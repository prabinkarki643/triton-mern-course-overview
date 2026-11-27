// src/components/profile/profile-panels.tsx
"use client";

// The three profile cards, in one file so /profile and /operator/profile
// render exactly the same thing inside their different shells.
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck, CircleAlert } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useChangePassword,
  useCurrentUser,
  useSendEmailVerifyOtp,
  useVerifyEmail,
} from "@/hooks/useAuth";
import {
  changePasswordSchema,
  verifyEmailSchema,
  type ChangePasswordFormData,
  type VerifyEmailFormData,
} from "@/schemas/authSchema";
import { formatDate } from "@/lib/format";

export function ProfilePanels() {
  const { data: user, isLoading } = useCurrentUser();

  if (isLoading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-48 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (!user) {
    return (
      <p className="text-muted-foreground">We could not load your profile.</p>
    );
  }

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Account</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <Row label="Name" value={user.name} />
          <Separator />
          <div className="flex items-start justify-between gap-4">
            <span className="text-muted-foreground">Email</span>
            <span className="flex flex-wrap items-center justify-end gap-2 text-right font-medium">
              {user.email}
              {user.emailVerified ? (
                <Badge variant="default">
                  <CircleCheck className="size-3" />
                  Verified
                </Badge>
              ) : (
                <Badge variant="secondary">
                  <CircleAlert className="size-3" />
                  Unverified
                </Badge>
              )}
            </span>
          </div>
          <Separator />
          <Row label="Phone" value={user.phone} />
          <Separator />
          <Row
            label="Account type"
            value={user.role === "operator" ? "Operator" : "Passenger"}
          />
          <Separator />
          <Row label="Joined" value={formatDate(user.createdAt)} />
        </CardContent>
      </Card>

      {/* Only shown while there is something to do. Once verified, the card
          disappears rather than sitting there saying "already done". */}
      {!user.emailVerified && <VerifyEmailCard />}

      <ChangePasswordCard />
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}

function VerifyEmailCard() {
  const [otpSent, setOtpSent] = useState(false);
  const sendOtp = useSendEmailVerifyOtp();
  const verifyEmail = useVerifyEmail();

  const form = useForm<VerifyEmailFormData>({
    resolver: zodResolver(verifyEmailSchema),
    defaultValues: { otp: "" },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Verify your email</CardTitle>
        <CardDescription>
          We will send a six-digit code to your address.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {!otpSent ? (
          <Button
            onClick={() =>
              sendOtp.mutate(undefined, { onSuccess: () => setOtpSent(true) })
            }
            disabled={sendOtp.isPending}
          >
            {sendOtp.isPending ? "Sending..." : "Send verification code"}
          </Button>
        ) : (
          <form
            onSubmit={form.handleSubmit((values) =>
              verifyEmail.mutate(values, { onSuccess: () => form.reset() })
            )}
          >
            <FieldGroup>
              <Controller
                name="otp"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>
                      Verification code
                    </FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      inputMode="numeric"
                      maxLength={6}
                      autoComplete="one-time-code"
                      placeholder="123456"
                      aria-invalid={fieldState.invalid}
                    />
                    <FieldDescription>
                      Check your inbox. The code expires in 10 minutes.
                    </FieldDescription>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={verifyEmail.isPending}>
                  {verifyEmail.isPending ? "Verifying..." : "Verify email"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={sendOtp.isPending}
                  onClick={() => sendOtp.mutate()}
                >
                  Resend code
                </Button>
              </div>
            </FieldGroup>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

function ChangePasswordCard() {
  const changePassword = useChangePassword();

  const form = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmNewPassword: "",
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Change password</CardTitle>
      </CardHeader>

      <CardContent>
        <form
          onSubmit={form.handleSubmit((values) =>
            changePassword.mutate(
              {
                currentPassword: values.currentPassword,
                newPassword: values.newPassword,
              },
              // Clear the fields on success -- leaving a password sitting in
              // a form after it has been changed is sloppy.
              { onSuccess: () => form.reset() }
            )
          )}
        >
          <FieldGroup>
            <Controller
              name="currentPassword"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    Current password
                  </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    type="password"
                    autoComplete="current-password"
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="newPassword"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>New password</FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    type="password"
                    autoComplete="new-password"
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldDescription>At least 6 characters.</FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="confirmNewPassword"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    Confirm new password
                  </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    type="password"
                    autoComplete="new-password"
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Button type="submit" disabled={changePassword.isPending}>
              {changePassword.isPending ? "Saving..." : "Change password"}
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
