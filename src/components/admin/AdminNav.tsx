"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BookOpen,
  Briefcase,
  FolderGit2,
  Inbox,
  LayoutDashboard,
  Layers,
  Share2,
  User,
} from "lucide-react";

const ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/profile", label: "Profil", icon: User },
  { href: "/admin/services", label: "Services", icon: Layers },
  { href: "/admin/projects", label: "Projects", icon: FolderGit2 },
  { href: "/admin/experiences", label: "Experiences", icon: Briefcase },
  { href: "/admin/certificates", label: "Certificates", icon: Award },
  { href: "/admin/socials", label: "Social Media", icon: Share2 },
  { href: "/admin/messages", label: "Inbox Pesan", icon: Inbox },
  { href: "/admin/guestbook", label: "Buku Tamu", icon: BookOpen },
];

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="flex lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0">
      {ITEMS.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`shrink-0 inline-flex items-center gap-2 px-3 py-2 border-2 border-neutral-900 text-xs font-black uppercase tracking-wide transition-colors ${
              active
                ? "bg-[#2CBC2C] text-white shadow-[3px_3px_0px_0px_#141414]"
                : "bg-white hover:bg-[#00D800]/30"
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
