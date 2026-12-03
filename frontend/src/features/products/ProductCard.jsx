import Card from '../../components/ui/Card';
import { formatRupiah } from '../../utils/format';
import styles from './ProductCard.module.css';

/**
 * Kartu produk roti yang dipakai bersama di Beranda dan Katalog.
 * Jika `imageUrl` belum tersedia, menampilkan kotak placeholder berwarna madu yang mudah diganti.
 */
export default function ProductCard({ product }) {
  const { name, category, price, imageUrl } = product;

  return (
    <Card padding="sm" className={styles.card}>
      <div className={styles.mediaBox}>
        {imageUrl ? (
          <img src={imageUrl} alt={name} className={styles.image} />
        ) : (
          <div className={styles.placeholder} aria-label={`Foto ${name}`}>
            <span>Foto {name}</span>
          </div>
        )}
      </div>
      <div className={styles.info}>
        <h3 className={styles.name}>{name}</h3>
        <p className={styles.category}>{category}</p>
        <p className={styles.price}>{formatRupiah(price)}</p>
      </div>
    </Card>
  );
}
