import { ArrowIcon } from "@/components/arrow-icon";
import { publicPageMetadata } from "@/lib/public-site-seo";
import Image from "next/image";
import Link from "next/link";

export const metadata = publicPageMetadata("/submit", "Short Film Submissions | Filmshow Brooklyn", "Submit your independent short film to Filmshow Volume 2 in Brooklyn, New York. Discover our live screening format and enter through FilmFreeway.");

export default function SubmitPage() {
  return (
    <main className="v2-tickets">
      <section className="v2-tickets__hero" aria-labelledby="submission-title">
        <Image src="/images/v2/the-crowd.jpg" alt="A short film projected for the Filmshow audience in Brooklyn" fill priority sizes="100vw" />
        <div className="v2-tickets__shade" />
        <div className="v2-tickets__heading">
          <p className="v2-kicker">Filmshow / Volume 2</p>
          <h1 id="submission-title">Submit.<br /><span>Your film.</span></h1>
          <p>Short films. A live audience. A show like no other.</p>
        </div>
      </section>
      <section className="v2-tickets__details" aria-label="Short film submission information">
        <div className="v2-tickets__stat">
          <p className="v2-kicker">Volume 1</p>
          <strong>225</strong>
          <p>tickets sold.</p>
        </div>
        <div className="v2-tickets__next">
          <p className="v2-kicker">Short film submissions</p>
          <h2>See your film<br />in the room.</h2>
          <p>Filmshow combines independent short films and live experimental theater in Brooklyn, New York. Selected films screen for a live audience that votes for its favorite film using marbles.</p>
          <p>Submissions are open for Volume 2. See FilmFreeway for current eligibility, fees, deadlines and submission details.</p>
          <a href="https://filmfreeway.com/TheFilmShow" target="_blank" rel="noreferrer">Submit on FilmFreeway <span><ArrowIcon direction="up-right" /></span></a>
          <Link href="/archive/v1">Look back at Volume 1 <span><ArrowIcon direction="up-right" /></span></Link>
        </div>
      </section>
    </main>
  );
}
