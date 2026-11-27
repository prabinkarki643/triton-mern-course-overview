// src/app/operator/profile/operator-profile-client.tsx
"use client";

// Exactly the same panels as /profile, inside the sidebar shell instead of
// the navbar one. The shell already supplies the padding, so this page adds
// none of its own.
import { ProfilePanels } from "@/components/profile/profile-panels";

export default function OperatorProfileClient() {
  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
        <p className="text-muted-foreground text-sm">
          Your operator account details and security.
        </p>
      </div>

      <ProfilePanels />
    </div>
  );
}
