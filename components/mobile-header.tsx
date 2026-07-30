import { StatsBar } from "./stats-bar";
import { MobileSidebar } from "./mobile-sidebar";

export const MobileHeader = () => {
  return (
    <nav className="fixed top-0 z-50 flex h-[56px] w-full items-center justify-between border-b bg-brand px-4 lg:hidden">
      <MobileSidebar />
      <StatsBar className="[&_span]:text-white [&_svg]:text-white" />
    </nav>
  );
};
