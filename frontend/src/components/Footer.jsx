export default function Footer() {
  return (
    <footer style={{ borderTop: '1px solid var(--line)', marginTop: 80, padding: '32px 0' }}>
      <div
        className="container"
        style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}
      >
        <span className="eyebrow" style={{ color: 'var(--moss)' }}>
          &copy; {new Date().getFullYear()} Basecamp Outfitters
        </span>
        <span className="eyebrow" style={{ color: 'var(--moss)' }}>
          Built for the trail, tested at camp
        </span>
      </div>
    </footer>
  );
}
