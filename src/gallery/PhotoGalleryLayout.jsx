import { Link, useSearchParams } from 'react-router';

import { CATEGORIES, PHOTOS } from './photos';
import './gallery.css';

export default function PhotoGalleryLayout() {
  const [searchParams] = useSearchParams();

  const raw = searchParams.get('category');
  const category = CATEGORIES.includes(raw) ? raw : 'all';

  const visiblePhotos =
    category === 'all'
      ? PHOTOS
      : PHOTOS.filter((photo) => photo.category === category);

  const categories = ['all', ...CATEGORIES];

  return (
    <main className="photo-gallery">
      <h1>Thư viện ảnh</h1>

      <nav aria-label="Photo categories" className="photo-categories">
        {categories.map((item) => (
          <Link
            key={item}
            to={
              item === 'all'
                ? '/gallery'
                : `/gallery?category=${item}`
            }
            aria-current={category === item ? 'true' : undefined}
          >
            {item}
          </Link>
        ))}
      </nav>

      <ul className="photo-grid">
        {visiblePhotos.map((photo) => {
          const params = new URLSearchParams();

          if (category !== 'all') {
            params.set('category', category);
          }

          params.set('photoId', photo.id);

          return (
            <li key={photo.id} className="photo-card">
              <Link
                to={`/gallery?${params.toString()}`}
                aria-label={`Xem ${photo.title}`}
              >
                <figure>
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    width={photo.width}
                    height={photo.height}
                    loading="lazy"
                  />
                  <figcaption>{photo.title}</figcaption>
                </figure>
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
