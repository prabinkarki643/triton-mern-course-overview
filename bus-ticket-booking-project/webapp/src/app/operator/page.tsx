// src/app/operator/page.tsx
// /operator on its own is not a page -- send people to the dashboard.
// The reference project does the same with <Navigate to="dashboard" replace />.
import { redirect } from "next/navigation";

export default function OperatorIndexPage() {
  redirect("/operator/dashboard");
}
