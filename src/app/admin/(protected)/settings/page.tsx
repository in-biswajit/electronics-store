import { SettingsForm } from "@/components/admin/settings-form";
import { getStoreSettings } from "@/lib/data/settings";

export const metadata = { title: "Store Settings" };

export default async function AdminSettingsPage() {
  const settings = await getStoreSettings();

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold text-foreground">Store Settings</h1>
      <SettingsForm initialData={settings} />
    </div>
  );
}
