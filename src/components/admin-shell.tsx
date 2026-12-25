"use client";
import { usePathname, useRouter } from "next/navigation";
import { ExternalLink, FileText, FolderKanban, LayoutDashboard, LogOut, Mail, Settings2 } from "lucide-react";
import type { ReactNode } from "react";

export function AdminShell({ children, siteName = "FLOWENEX" }: { children: ReactNode; siteName?: string }) {
  const pathname = usePathname(); const router = useRouter();
  async function logout() { await fetch("/api/auth", { method: "DELETE" }); router.replace("/logingin"); }
  const links = [["/admin", "Overview", LayoutDashboard], ["/admin/content", "Page content", FileText], ["/admin/projects", "Projects", FolderKanban], ["/admin/contact", "Contact details", Mail], ["/admin/settings", "Site settings", Settings2]] as const;
  return <main className="cms-shell"><aside className="cms-sidebar"><a className="cms-logo" href="/"><span className="cms-logo-mark">F</span><span>{siteName}</span></a><div className="cms-workspace"><span className="cms-avatar">A</span><div><strong>Administrator</strong><small>Content manager</small></div></div><nav className="cms-nav"><span className="cms-nav-label">WORKSPACE</span>{links.map(([href,label,Icon]) => <a className={pathname === href ? "active" : ""} href={href} key={href}><Icon size={17}/>{label}</a>)}</nav><div className="cms-sidebar-footer"><a href="/" target="_blank" rel="noreferrer"><ExternalLink size={16}/> View live website</a><button type="button" onClick={logout}><LogOut size={16}/> Sign out</button></div></aside><section className="cms-main">{children}</section></main>;
}
