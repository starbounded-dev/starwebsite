import Link from "next/link";
import { Arrow } from "@/components/Icons";
import { Bounds } from "@/components/Bounds";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";

export default function NotFound() {
  return (
    <>
      <Nav />
      <main id="main-content" className="wrap section">
        <div className="closing-panel">
          <Bounds />
          <h1>Page not found</h1>
          <p>Check the address or return to the Starbounded home page.</p>
          <div className="button-row">
            <Link href="/" className="button button-primary">
              Back to Starbounded <Arrow />
            </Link>
            <a href="/docs/" className="text-link">
              LuxEngine documentation <Arrow />
            </a>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
