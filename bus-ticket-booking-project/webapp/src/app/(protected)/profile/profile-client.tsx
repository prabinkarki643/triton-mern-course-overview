// src/app/(protected)/profile/profile-client.tsx
"use client";

import { ProfilePanels } from "@/components/profile/profile-panels";

export default function ProfileClient() {
  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
        <p className="text-muted-foreground text-sm">
          Your account details and security.
        </p>
      </div>

      <ProfilePanels />
    </div>
  );
}
