import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link href="/" className="home-link"><img src="/brand/icon-black.svg" alt="Limelight home" /></Link>
      <nav aria-label="Main">
        <Link href="/#how">How it works</Link>
        <Link href="/#films">Films</Link>
        <Link href="/#money">Where the money goes</Link>
        <Link href="/#questions">Questions</Link>
      </nav>
      <Link href="/app" className="open">Choose a film</Link>
    </header>
  );
}
