import { Footer } from "@/components/site/footer";
import { Navbar } from "@/components/site/navbar";
import { SmoothScroll } from "@/components/site/smooth-scroll";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SmoothScroll />
      <div className="atmosphere" aria-hidden />
      <Navbar />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
