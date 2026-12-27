import { Footer } from "@/components/site/footer";
import { Navbar } from "@/components/site/navbar";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="atmosphere" aria-hidden />
      <Navbar />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
