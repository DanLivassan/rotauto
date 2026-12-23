"use client";

import { CarFront, LayoutDashboard, List, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const navigation = [
  { href: "/", label: "Visão geral", icon: LayoutDashboard },
  { href: "/sinistros", label: "Sinistros", icon: List },
];

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const current = navigation.find(({ href }) => href === pathname || (href !== "/" && pathname.startsWith(`${href}/`)));

  return (
    <>
      <a className="skip-link" href="#conteudo">Ir para o conteúdo</a>
      <aside className="sidebar">
        <Link className="brand" href="/" aria-label="Eixo — visão geral">
          <span className="brand-icon"><ShieldCheck size={24} aria-hidden="true" /></span>
          <span>Eixo <small>REGULAÇÃO AUTO</small></span>
        </Link>
        <nav className="navigation" aria-label="Principal">
          <p className="nav-heading">OPERAÇÃO</p>
          {navigation.map(({ href, label, icon: Icon }) => (
            <Link href={href} key={href} aria-current={current?.href === href ? "page" : undefined}>
              <Icon size={18} aria-hidden="true" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-note">
          <CarFront size={17} aria-hidden="true" />
          <div>Carteira Auto <span>Colisões sem vítimas</span></div>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <span>{current?.label ?? "Regulação Auto"}</span>
          <span className="demo"><i aria-hidden="true" /> Demonstração</span>
        </header>
        <main id="conteudo" tabIndex={-1}>{children}</main>
      </div>
    </>
  );
}
