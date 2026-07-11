export default function ProductCardSkeleton() {
  return (
    <div className="card" style={{ display: 'block', overflow: 'hidden', pointerEvents: 'none' }}>
      <div
        className="shimmer"
        style={{
          width: '100%',
          aspectRatio: '1 / 1',
          background: 'var(--forest-light)',
          animation: 'pulse 1.5s infinite ease-in-out'
        }}
      />
      <div style={{ padding: '14px 16px' }}>
        <div
          style={{
            height: 12,
            width: '40%',
            background: 'var(--forest-light)',
            marginBottom: 10,
            borderRadius: 4,
            animation: 'pulse 1.5s infinite ease-in-out'
          }}
        />
        <div
          style={{
            height: 20,
            width: '80%',
            background: 'var(--forest-light)',
            marginBottom: 15,
            borderRadius: 4,
            animation: 'pulse 1.5s infinite ease-in-out'
          }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div
            style={{
              height: 16,
              width: '30%',
              background: 'var(--forest-light)',
              borderRadius: 4,
              animation: 'pulse 1.5s infinite ease-in-out'
            }}
          />
          <div
            style={{
              height: 16,
              width: '20%',
              background: 'var(--forest-light)',
              borderRadius: 4,
              animation: 'pulse 1.5s infinite ease-in-out'
            }}
          />
        </div>
      </div>
    </div>
  );
}
