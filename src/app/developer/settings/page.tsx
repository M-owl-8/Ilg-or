import { auth } from "@/lib/auth";
import { SettingsPage } from "@/components/settings/settings-page";

export default async function DeveloperSettingsPage() {
  const session = await auth();
  return <SettingsPage user={{ name: session!.user.name, email: session!.user.email }} />;
}
