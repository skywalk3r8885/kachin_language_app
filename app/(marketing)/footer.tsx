//footer component for marketing page, with "kachin logo" and "language name" (and it's colours)

import { Button } from "@/components/ui/button";
import Image from "next/image";

export const Footer = () => {
  return (
    <footer className="hidden lg:block h-20 w-full border-t-2 border-border p-2">
      <div className="max-w-screen-lg mx-auto flex items-center justify-evenly h-full">
        <Button size="lg" variant="ghost" className="w-full">
          <Image
            src="/kc.svg"
            alt="Kachin"
            width={32}
            height={40}
            className="mr-4 rounded-md"
          />
          Kachin
        </Button>
      </div>
    </footer>
  );
};
