// Client component: it hands icon components down to <SidebarItem>, and a
// component reference can't cross the server/client boundary as a prop.
"use client";

import Link from "next/link";
import Image from "next/image";
import { ClerkLoading, ClerkLoaded, UserButton } from "@clerk/nextjs";
import {
  BookOpen,
  GraduationCap,
  Loader,
  ShoppingCart,
  Trophy,
  Type,
} from "lucide-react";

import { cn } from "@/lib/utils";

import { GuestBadge } from "./guest-badge";
import { SidebarItem } from "./sidebar-item";
import { ThemeSelector } from "./theme-selector";
import { ThemeSwitcher } from "./theme-switcher";

type Props = {
  className?: string;
};

export const Sidebar = ({ className }: Props) => {
  return (
    <div
      className={cn(
        "top-0 left-0 flex h-full flex-col border-r-2 bg-sidebar px-4 lg:fixed lg:w-[256px]",
        className,
      )}
    >
      <Link href="/learn">
        <div className="flex items-center gap-x-3 pt-8 pb-7 pl-4">
          <Image src="/mascot.svg" height={40} width={40} alt="" />
          <h1 className="text-xl font-extrabold tracking-wide text-brand-text">
            Kachin Language App
          </h1>
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-y-2">
        <SidebarItem label="Learn" href="/learn" icon={GraduationCap} />
        <SidebarItem label="Vocabulary" href="/vocabulary" icon={BookOpen} />
        <SidebarItem label="AǍEĒÈ" href="/alphabet" icon={Type} />
        <SidebarItem label="Achievements" href="/achievements" icon={Trophy} />
        <SidebarItem label="Shop" href="/shop" icon={ShoppingCart} />
      </div>

      <div className="flex flex-col gap-3 border-t-2 py-4">
        <GuestBadge />

        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-x-2">
            <Image
              src="/kc.svg"
              alt="Flag of Kachin State"
              width={28}
              height={18}
              className="rounded-sm border border-border"
            />
            <span className="text-sm font-semibold text-muted-foreground">
              Jinghpaw
            </span>
          </div>

          <div className="flex items-center gap-x-2">
            {/* Palette, then light/dark — the two are independent. */}
            <ThemeSelector />
            <ThemeSwitcher />

            <ClerkLoading>
              <Loader className="h-5 w-5 animate-spin text-muted-foreground" />
            </ClerkLoading>
            <ClerkLoaded>
              <UserButton />
            </ClerkLoaded>
          </div>
        </div>
      </div>
    </div>
  );
};
