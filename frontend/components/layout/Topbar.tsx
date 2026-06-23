import { UserButton } from "@clerk/nextjs";

export function Topbar() {
  return (
    <header className="h-16 bg-white border-b flex items-center justify-between px-6 bg-white">
      <div className="font-semibold text-lg md:hidden">DialysisAI</div>
      <div className="flex items-center ml-auto gap-4">
        <UserButton />
      </div>
    </header>
  );
}
