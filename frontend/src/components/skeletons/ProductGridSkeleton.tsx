import ProductCardSkeleton from './ProductCardSkeleton';

export default function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  const skeletons = Array.from({ length: count }, (_, idx) => idx);

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '32px'
      }}
    >
      {skeletons.map((i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
