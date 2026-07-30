// Reference page for every button variant. Edit the variants themselves in
// components/ui/button.tsx. Visit /buttons to see them.

import { Button } from "@/components/ui/button";

const VARIANTS = [
  "default",
  "primary",
  "primaryOutline",
  "secondary",
  "secondaryOutline",
  "correct",
  "danger",
  "dangerOutline",
  "super",
  "superOutline",
  "ghost",
  "sidebar",
  "sidebarOutline",
] as const;

const ButtonPage = () => {
  return (
    <div className="mx-auto flex max-w-[420px] flex-col gap-4 p-8">
      <h1 className="text-2xl font-bold text-foreground">Buttons</h1>
      <p className="text-sm text-muted-foreground">
        Every variant re-themes automatically in dark mode. Toggle it from the
        sidebar.
      </p>

      {VARIANTS.map((variant) => (
        <Button key={variant} variant={variant}>
          {variant}
        </Button>
      ))}
    </div>
  );
};

export default ButtonPage;
