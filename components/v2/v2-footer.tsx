import { BrevoSignup } from "@/components/brevo-signup";
import Link from "next/link";

export function V2Footer() {
  return (
    <>
    <div id="stay-in-the-loop" className="v2-newsletter"><BrevoSignup placement="footer" /></div>
    <footer className="v2-footer">
      <Link href="/#trailer" className="v2-footer__brand" aria-label="Filmshow — back to top"><i aria-hidden="true" />FILMSHOW</Link>
      <p>Short films and live theater.<br />Brooklyn, New York.</p>
      <div className="v2-footer__links">
        <Link href="/archive">Archive</Link>
        <Link href="/submit">Submit a film</Link>
        <Link href="/tickets">Tickets</Link>
      </div>
      <span>© {new Date().getFullYear()} Filmshow</span>
    </footer>
    </>
  );
}
