import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Arrow } from "@/components/Icons";
import { Nav } from "@/components/Nav";

export default function NotFound() {
  return (
    <>
      <Nav />
      <main id="main-content" className="wrap lost">
        <h1>Nothing in these bounds</h1>
        <p>This page doesn’t exist, or it moved.</p>
        <div className="link-row">
          <Link href="/" className="button">Back to Starbounded <Arrow /></Link>
          <Link href="/docs" className="text-link">LuxEngine docs <Arrow /></Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
