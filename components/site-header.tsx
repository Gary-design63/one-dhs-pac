"use client";
import "@/lib/ask/screen-context";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import { LearningReturn } from "./learning-return";

const SECTIONS: Array<[string, string]> = [["Home", "/"], ["Your work", "/work"], ["Across DHS", "/areas"], ["Learn", "/learn"], ["Navigator", "/culture-navigator"], ["Workplace", "/one-dsd/workplace"], ["Leadership", "/learn/leadership"], ["Library", "/library"], ["Topics A–Z", "/topics"], ["Communities", "/minnesota-communities"]];
function navigation(short: string) {
  return SECTIONS.map(([label, href]) => {
    if (short === "One DSD" && href === "/areas") return ["Begin with equity", "/start"];
    if (short !== "One DSD" && href === "/minnesota-communities") return [label, "/library?collection=minnesota-communities"];
    return [label, href];
  });
}

export function SiteHeader({ owner, short = "One DHS", name = "One DHS People, Access and Culture" }: { owner?: string; short?: string; name?: string }) {
  // Load DSD hubs as documents so Next does not substitute the long-form RSC view.
  const HubLink = short === "One DSD" ? "a" : Link;
  const pathname = usePathname();
  // The menu remembers the page it was opened on, so moving to another page closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  return <><header className="mn-header" data-unit={short === "One DSD" ? "dsd" : "dhs"}>
    <a className="skip" href="#main">Skip to main content</a>
    <div className="mn-top">
      <HubLink href="/" className="mn-brand" aria-label={`${name} home`}>
        <Image src="/images/dhs-logo.png" width={319} height={68} alt="Minnesota Department of Human Services" priority />
        <span ><strong>{short}</strong><span>People, Access and Culture</span></span>
      </HubLink>
      <div className="mn-tools">
        <Link className="mn-ask" href="/ask" aria-current={pathname === "/ask" ? "page" : undefined}>Ask</Link>
        <HubLink className="mn-tool" href="/library" aria-current={pathname === "/library" ? "page" : undefined}>Search</HubLink>
        {owner ? <Link className="mn-tool" href="/manage">Manage</Link> : null}
        <button type="button" className="mn-menu" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpenOn(open ? null : pathname)}>Menu</button>
      </div>
      <form className="mn-search" role="search" action="/library">
        <input aria-label="Search the library" name="q" type="search" placeholder="Search" />
        <button aria-label="Submit search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg></button>
      </form>
    </div>
    <nav id="site-nav" aria-label="Program" className={open ? "is-open" : ""}>
      <div className="mn-links">{navigation(short).map(([label, href]) => <HubLink key={label} href={href} aria-current={pathname === href ? "page" : undefined}>{label}</HubLink>)}</div>
    </nav>
  </header><Suspense fallback={null}><LearningReturn /></Suspense></>;
}
