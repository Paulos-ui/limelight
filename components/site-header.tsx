import Link from "next/link";

export function SiteHeader({ inApp = false }: { inApp?: boolean }) {
  return (
    <header className="site-header">
      <Link href="/" className="home-link"><img src="/brand/icon-black.svg" alt="Limelight home" /></Link>
      <nav aria-label="Main">
        <Link href="/#how">How it works</Link>
        <Link href="/#film">The film</Link>
        <Link href="/#money">The money</Link>
        <Link href="/#questions">Questions</Link>
      </nav>
      {inApp ? <Link href="/" className="open">Read the story</Link> : <Link href="/app" className="open">Open the app</Link>}
    </header>
  );
}
