import Card from '../../components/ui/Card';
import { formatRupiah } from '../../utils/format';

/**
 * Kartu produk roti persis seperti acuan original (tanpa badge pill, rasio foto 4:3)
 * dengan animasi masuk bertahap dan hover halus.
 */
export default function ProductCard({ product, index = 0 }) {
  const { name, category, price, imageUrl } = product;
  const staggerDelay = `${Math.min(index, 7) * 55}ms`;

  return (
    <Card
      padding="sm"
      style={{ animationDelay: staggerDelay }}
      className="group flex h-full flex-col gap-3 animate-product-enter motion-reduce:animate-none transition-all duration-200 ease-out hover:-translate-y-1 hover:border-honey-border hover:shadow-float"
    >
      <div className="aspect-[4/3] w-full overflow-hidden rounded-[14px] bg-honey-pale">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04] motion-reduce:transform-none"
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center bg-gradient-to-br from-honey-light to-honey p-4 text-center text-[15px] font-bold text-brown-dark"
            aria-label={`Foto ${name}`}
          >
            <span>Foto {name}</span>
          </div>
        )}
      </div>
      <div className="flex flex-col gap-1 px-1 pb-1">
        <h3 className="text-[19px] font-extrabold text-brown-dark">{name}</h3>
        <p className="text-[15px] text-brown-medium">{category}</p>
        <p className="mt-1 text-[17px] font-extrabold text-brown-dark">
          {formatRupiah(price)}
        </p>
      </div>
    </Card>
  );
}
