import { AppHeader } from "@/components/app-header";

/** Layout for the developer's screens. The client page does not use it. */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <AppHeader />
      <main className="mx-auto w-full max-w-[1440px] px-5 pt-7 pb-18 md:px-12 md:pt-12">{children}</main>
    </>
  );
}
