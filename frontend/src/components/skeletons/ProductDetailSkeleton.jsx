export default function ProductDetailSkeleton() {
  return (
    <div
      className="container"
      style={{
        padding: '80px 24px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: 64,
        alignItems: 'start',
        pointerEvents: 'none'
      }}
    >
      {/* Product Image Skeleton */}
      <div
        style={{
          width: '100%',
          aspectRatio: '1 / 1',
          background: 'var(--forest-light)',
          animation: 'pulse 1.5s infinite ease-in-out',
          borderRadius: 'var(--radius)'
        }}
      />

      {/* Info Panel Skeleton */}
      <div>
        {/* Category */}
        <div
          style={{
            height: 12,
            width: '25%',
            background: 'var(--forest-light)',
            marginBottom: 16,
            borderRadius: 4,
            animation: 'pulse 1.5s infinite ease-in-out'
          }}
        />

        {/* Title */}
        <div
          style={{
            height: 48,
            width: '80%',
            background: 'var(--forest-light)',
            marginBottom: 20,
            borderRadius: 4,
            animation: 'pulse 1.5s infinite ease-in-out'
          }}
        />

        {/* Rating and Price */}
        <div
          style={{
            display: 'flex',
            gap: 16,
            alignItems: 'center',
            marginBottom: 32
          }}
        >
          <div
            style={{
              height: 24,
              width: '15%',
              background: 'var(--forest-light)',
              borderRadius: 4,
              animation: 'pulse 1.5s infinite ease-in-out'
            }}
          />
          <div
            style={{
              height: 24,
              width: '25%',
              background: 'var(--forest-light)',
              borderRadius: 4,
              animation: 'pulse 1.5s infinite ease-in-out'
            }}
          />
        </div>

        {/* Description Lines */}
        <div style={{ marginBottom: 40 }}>
          <div
            style={{
              height: 14,
              width: '100%',
              background: 'var(--forest-light)',
              marginBottom: 8,
              borderRadius: 4,
              animation: 'pulse 1.5s infinite ease-in-out'
            }}
          />
          <div
            style={{
              height: 14,
              width: '95%',
              background: 'var(--forest-light)',
              marginBottom: 8,
              borderRadius: 4,
              animation: 'pulse 1.5s infinite ease-in-out'
            }}
          />
          <div
            style={{
              height: 14,
              width: '85%',
              background: 'var(--forest-light)',
              borderRadius: 4,
              animation: 'pulse 1.5s infinite ease-in-out'
            }}
          />
        </div>

        {/* Add to Cart Button */}
        <div
          style={{
            height: 48,
            width: '100%',
            background: 'var(--forest-light)',
            borderRadius: 4,
            animation: 'pulse 1.5s infinite ease-in-out'
          }}
        />
      </div>
    </div>
  );
}
