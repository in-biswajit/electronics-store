import Link from "next/link";
import { AlertTriangle, MessageSquare, MessageSquarePlus, Package, PackageCheck, Sunrise, Wrench, ClipboardList } from "lucide-react";
import { StatCard } from "@/components/admin/stat-card";
import { Button } from "@/components/ui/button";
import { getDashboardStats } from "@/lib/data/dashboard";

export const metadata = { title: "Dashboard" };

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-foreground">Dashboard</h1>
        <div className="flex gap-2">
          <Button render={<Link href="/admin/products/new" />} size="sm">
            Add Product
          </Button>
          <Button render={<Link href="/admin/categories" />} variant="outline" size="sm">
            Add Category
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <StatCard icon={Package} label="Total Products" value={stats.totalProducts} />
        <StatCard icon={PackageCheck} label="Active Products" value={stats.activeProducts} tone="success" />
        <StatCard icon={AlertTriangle} label="Out of Stock" value={stats.outOfStock} tone="warning" />
        <StatCard icon={MessageSquare} label="Total Enquiries" value={stats.totalEnquiries} />
        <StatCard icon={MessageSquarePlus} label="New Enquiries" value={stats.newEnquiries} tone="success" />
        <StatCard icon={Sunrise} label="Today's Enquiries" value={stats.todaysEnquiries} />
        <StatCard icon={Wrench} label="Service Requests" value={stats.totalServiceRequests} />
        <StatCard icon={ClipboardList} label="New Service Requests" value={stats.newServiceRequests} tone="success" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold text-foreground">Manage Products</h2>
          <p className="text-sm text-muted-foreground">
            Add new products, update pricing, or mark items as featured and best deals.
          </p>
          <Button render={<Link href="/admin/products" />} variant="outline" className="mt-1 w-fit">
            View Products
          </Button>
        </div>
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold text-foreground">Enquiries</h2>
          <p className="text-sm text-muted-foreground">
            Respond to customer enquiries and track their status through to conversion.
          </p>
          <Button render={<Link href="/admin/enquiries" />} variant="outline" className="mt-1 w-fit">
            View Enquiries
          </Button>
        </div>
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold text-foreground">Services</h2>
          <p className="text-sm text-muted-foreground">
            Manage the services you offer — repair, installation and maintenance.
          </p>
          <Button render={<Link href="/admin/services" />} variant="outline" className="mt-1 w-fit">
            View Services
          </Button>
        </div>
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold text-foreground">Service Requests</h2>
          <p className="text-sm text-muted-foreground">
            Contact customers, schedule visits and assign technicians.
          </p>
          <Button render={<Link href="/admin/service-requests" />} variant="outline" className="mt-1 w-fit">
            View Service Requests
          </Button>
        </div>
      </div>
    </div>
  );
}
