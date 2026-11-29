import Link from "next/link";
import { BookOpen, Briefcase, Award, FolderGit2, Inbox, Layers, Share2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

async function count(
  supabase: Awaited<ReturnType<typeof createClient>>,
  table: string,
  filter?: { column: string; value: boolean }
) {
  let query = supabase.from(table).select("*", { count: "exact", head: true });
  if (filter) query = query.eq(filter.column, filter.value);
  const { count: total } = await query;
  return total ?? 0;
}

export default async function AdminDashboard() {
  const supabase = await createClient();

  const [projects, experiences, certificates, services, socials, unread, pending] = await Promise.all([
    count(supabase, "projects"),
    count(supabase, "experiences"),
    count(supabase, "certificates"),
    count(supabase, "services"),
    count(supabase, "socials"),
    count(supabase, "contact_messages", { column: "is_read", value: false }),
    count(supabase, "guestbook", { column: "is_approved", value: false }),
  ]);

  const stats = [
    { href: "/admin/projects", label: "Projects", value: projects, icon: FolderGit2 },
    { href: "/admin/experiences", label: "Experiences", value: experiences, icon: Briefcase },
    { href: "/admin/certificates", label: "Certificates", value: certificates, icon: Award },
    { href: "/admin/services", label: "Services", value: services, icon: Layers },
    { href: "/admin/socials", label: "Social Media", value: socials, icon: Share2 },
  ];

  const alerts = [
    { href: "/admin/messages", label: "Pesan belum dibaca", value: unread, icon: Inbox },
    { href: "/admin/guestbook", label: "Buku tamu menunggu persetujuan", value: pending, icon: BookOpen },
  ];

  return (
    <div>
      <h1 className="text-2xl font-black uppercase tracking-tight">Dashboard</h1>
      <p className="text-xs text-neutral-600 mt-1">
        Semua perubahan langsung tampil di website tanpa deploy ulang.
      </p>

      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {alerts.map(({ href, label, value, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`p-4 border-2 border-neutral-900 flex items-center justify-between transition-colors ${
              value > 0
                ? "bg-[#00D800] shadow-[4px_4px_0px_0px_#141414]"
                : "bg-white shadow-[4px_4px_0px_0px_#141414] hover:bg-[#00D800]/20"
            }`}
          >
            <div>
              <div className="text-3xl font-black">{value}</div>
              <div className="text-xs font-mono font-bold uppercase">{label}</div>
            </div>
            <Icon className="w-8 h-8" />
          </Link>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-4">
        {stats.map(({ href, label, value, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="p-4 bg-white border-2 border-neutral-900 shadow-[4px_4px_0px_0px_#141414] hover:shadow-[4px_4px_0px_0px_#2CBC2C] transition-all"
          >
            <Icon className="w-5 h-5 text-[#2CBC2C]" />
            <div className="mt-2 text-2xl font-black">{value}</div>
            <div className="text-xs font-mono font-bold uppercase text-neutral-600">{label}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
