import { Sidebar } from "@/components/sidebar";
import { MobileHeader } from "@/components/mobile-header";
import { PlacementGate } from "@/components/placement-gate";
import { StatsBar } from "@/components/stats-bar";

type Props = {
  children: React.ReactNode;
};

const MainLayout = ({ children }: Props) => {
  return (
    <>
      {/* First visit goes to the placement test, wherever they landed. */}
      <PlacementGate />
      <MobileHeader />
      <Sidebar className="hidden lg:flex" />

      <main className="h-full pt-[56px] lg:pt-0 lg:pl-[256px]">
        <div className="mx-auto h-full max-w-[1056px] px-4 pt-6 pb-12 lg:px-8">
          <StatsBar className="mb-6 hidden lg:flex" />
          {children}
        </div>
      </main>
    </>
  );
};

export default MainLayout;
