"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

type Props = {
  label: string;
  href: string;
  icon: LucideIcon;
};

export const SidebarItem = ({ label, href, icon: Icon }: Props) => {
  const pathname = usePathname();
  // Highlight the section, not just the exact page, so /vocabulary/family
  // still marks Vocabulary as active.
  const active = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Button
      variant={active ? "sidebarOutline" : "sidebar"}
      className="h-[52px] justify-start"
      asChild
    >
      <Link href={href}>
        <Icon className="mr-4 h-5 w-5" />
        {label}
      </Link>
    </Button>
  );
};
