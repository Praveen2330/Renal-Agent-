import { redirect } from "next/navigation";

// The dashboard is served by app/(dashboard)/page.tsx at route "/"
// This file handles anyone who navigates to /dashboard directly
export default function DashboardRedirect() {
  redirect("/");
}
