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
      className="group flex h-full flex-col gap-2 p-2.5 sm:gap-3 sm:p-4 animate-product-enter motion-reduce:animate-none transition-all duration-200 ease-out hover:-translate-y-1 hover:border-honey-border hover:shadow-float"
    >
      <div className="aspect-[4/3] w-full overflow-hidden rounded-[10px] bg-honey-pale sm:rounded-[14px]">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04] motion-reduce:transform-none"
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center bg-gradient-to-br from-honey-light to-honey p-3 text-center text-[13px] font-bold text-brown-dark sm:p-4 sm:text-[15px]"
            aria-label={`Foto ${name}`}
          >
            <span>Foto {name}</span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col justify-between gap-1.5 px-0.5 pb-0.5 sm:px-1 sm:pb-1">
        <div className="flex flex-col gap-0.5 sm:gap-1">
          <h3 className="line-clamp-2 text-[14.5px] font-extrabold leading-[1.3] text-brown-dark sm:text-[18px]">
            {name}
          </h3>
          <p className="text-[12.5px] text-brown-medium sm:text-[15px]">{category}</p>
        </div>
        <p className="text-[14px] font-extrabold text-brown-dark sm:mt-0.5 sm:text-[17px]">
          {formatRupiah(price)}
        </p>
      </div>
    </Card>
  );
}
