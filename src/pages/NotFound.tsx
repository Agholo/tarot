import { Link } from 'react-router'

export default function NotFound() {
  return (
    <main className="intro">
      <title>Not found — The Pictorial Key to the Tarot</title>
      <div
        className="container stack"
        style={{ gap: 20, paddingBlock: '96px 120px', alignItems: 'flex-start' }}
      >
        <div className="eyebrow">Not found</div>
        <h1 className="section-title">This page is not in the book</h1>
        <p className="muted">The card or page you were looking for does not exist.</p>
        <Link className="btn" to="/cards" style={{ marginTop: 12 }}>
          See all the cards
        </Link>
      </div>
    </main>
  )
}
