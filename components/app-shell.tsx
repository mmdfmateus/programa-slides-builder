import Link from "next/link";
import { Toaster } from "@/components/ui/sonner";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-col">
      <header className="border-b bg-background">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <Link href="/" className="font-semibold tracking-tight">
            Programa Slides
          </Link>
          <nav className="flex items-center gap-1">
            <Link
              href="/biblioteca"
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
            >
              Biblioteca
            </Link>
            <Link
              href="/programas"
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
            >
              Programas
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">{children}</main>
      <Toaster />
    </div>
  );
}
