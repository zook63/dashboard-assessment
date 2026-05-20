import Image from "next/image";

export function DashboardHeader() {
  return (
    <header className="border-b border-border bg-card/40">
      <div className="mx-auto flex max-w-content items-center gap-3 px-4 py-4 sm:px-6">
        <Image
          src="/logo.png"
          alt="ArmorHQ"
          width={36}
          height={36}
          className="h-9 w-9 shrink-0"
          priority
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold tracking-tight">ArmorHQ</p>
          <p className="truncate text-xs text-muted">Sales floor — week over week</p>
        </div>
      </div>
    </header>
  );
}
