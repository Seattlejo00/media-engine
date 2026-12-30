"use client";

import Link from "next/link";
import { useState } from "react";

const links = [
  { href: "/scriptrunner-cloud", label: "ScriptRunner Cloud" },
  { href: "/#work", label: "Work" },
  { href: "/#about", label: "About" },
  { href: "/business", label: "Contact" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link className="wordmark" href="/" aria-label="Distomos home">
          <i>D</i>
          <span>DISTOMOS</span>
        </Link>
        <button
          className="nav-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Close" : "Menu"}
        </button>
        <nav id="site-nav" className={open ? "site-nav open" : "site-nav"} aria-label="Primary">
          {links.map((link) => (
            <Link key={link.href} href={link.href} onClick={() => setOpen(false)}>
              {link.label}
            </Link>
          ))}
          <Link className="nav-cta-mobile" href="/scriptrunner-cloud#risk-report" onClick={() => setOpen(false)}>
            Free risk report
          </Link>
        </nav>
        <Link className="nav-cta" href="/scriptrunner-cloud#risk-report">
          Free risk report
        </Link>
      </div>
    </header>
  );
}
