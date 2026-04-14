import Link from "next/link";
import { redirect } from "next/navigation";

import { HistorySidebar } from "@/components/HistorySidebar";
import { SignOutButton } from "@/components/SignOutButton";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/dashboard" className="text-lg font-bold">
            Fiverr Gig Optimizer
          </Link>
          <div className="flex items-center gap-4 text-sm text-neutral-700">
            <span className="hidden sm:inline">{user.email}</span>
            <SignOutButton />
          </div>
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-6 px-6 py-8">
        <aside className="hidden w-64 shrink-0 md:block">
          <HistorySidebar />
        </aside>
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
