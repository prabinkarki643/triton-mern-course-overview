// src/app/(auth)/forgot-password/forgot-password-client.tsx
"use client";

// A two-step wizard on ONE url. Step 1 asks for the email; step 2 takes the
// code from that email plus the new password.
//
// Two useForm instances, not one, because the two steps validate different
// things. The `key` on each <form> is not optional -- see the comment on it
// below.
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useForgotPassword, useResetPassword } from "@/hooks/useAuth";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  type ForgotPasswordFormData,
  type ResetPasswordFormData,
} from "@/schemas/authSchema";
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

export default function ForgotPasswordClient() {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "reset">("email");
  const [email, setEmail] = useState("");

  const forgotPassword = useForgotPassword();
  const resetPassword = useResetPassword();

  const emailForm = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const resetForm = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { otp: "", newPassword: "", confirmPassword: "" },
  });

  function onRequestCode(values: ForgotPasswordFormData) {
    forgotPassword.mutate(values, {
      onSuccess: () => {
        setEmail(values.email);
        setStep("reset");
      },
    });
  }

  function onResetPassword(values: ResetPasswordFormData) {
    resetPassword.mutate(
      {
        email,
        otp: values.otp,
        newPassword: values.newPassword,
      },
      {
        onSuccess: () => router.push("/login"),
      }
    );
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>
          {step === "email" ? "Forgot your password?" : "Enter your code"}
        </CardTitle>
        <CardDescription>
          {step === "email"
            ? "We will email you a six-digit code."
            : `We sent a code to ${email}. It expires in 10 minutes.`}
        </CardDescription>
      </CardHeader>

      <CardContent>
        {step === "email" ? (
          // The key matters. Without a DISTINCT key on each step's <form>,
          // React reuses the same element when the step changes, and the
          // second form's Controllers stay wired to the first form's
          // `control` -- so typing does nothing and validation never fires.
          <form
            key="email-step"
            onSubmit={emailForm.handleSubmit(onRequestCode)}
          >
            <FieldGroup>
              <Controller
                name="email"
                control={emailForm.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      type="email"
                      autoComplete="email"
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Button
                type="submit"
                disabled={forgotPassword.isPending}
                className="bg-brand-strong text-brand-foreground hover:bg-brand-strong/90"
              >
                {forgotPassword.isPending ? "Sending..." : "Send me a code"}
              </Button>

              <p className="text-muted-foreground text-center text-sm">
                <Link href="/login" className="underline">
                  Back to log in
                </Link>
              </p>
            </FieldGroup>
          </form>
        ) : (
          <form
            key="reset-step"
            onSubmit={resetForm.handleSubmit(onResetPassword)}
          >
            <FieldGroup>
              <Controller
                name="otp"
                control={resetForm.control}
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
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="newPassword"
                control={resetForm.control}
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
                name="confirmPassword"
                control={resetForm.control}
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

              <Button
                type="submit"
                disabled={resetPassword.isPending}
                className="bg-brand-strong text-brand-foreground hover:bg-brand-strong/90"
              >
                {resetPassword.isPending ? "Saving..." : "Set new password"}
              </Button>

              <Button
                type="button"
                variant="ghost"
                onClick={() => setStep("email")}
              >
                Use a different email
              </Button>
            </FieldGroup>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
