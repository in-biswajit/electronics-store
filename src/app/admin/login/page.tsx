import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { DEMO_ADMIN, isDbConfigured } from "@/lib/db-mode";

export const metadata = { title: "Admin Login" };

export default function AdminLoginPage() {
  return <AdminLoginForm demoHint={isDbConfigured ? null : { email: DEMO_ADMIN.email, password: DEMO_ADMIN.password }} />;
}
