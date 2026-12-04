import { useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router';
import { CATEGORIES, PHOTOS } from './photos';
import './gallery.css';

export default function PhotoGalleryLayout() {
  const [searchParams, setSearchParams] = useSearchParams();

  const raw = searchParams.get('category');
  const category = CATEGORIES.includes(raw) ? raw : 'all';

  const visiblePhotos =
    category === 'all'
      ? PHOTOS
      : PHOTOS.filter((photo) => photo.category === category);

  // Ảnh được chọn lấy trực tiếp từ URL.
  const selectedPhoto =
    PHOTOS.find((photo) => photo.id === searchParams.get('photoId')) ?? null;

  const dialogRef = useRef(null);

  // Đồng bộ trạng thái dialog với selectedPhoto.
  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (selectedPhoto && !dialog.open) {
      dialog.showModal();
    } else if (!selectedPhoto && dialog.open) {
      dialog.close();
    }
  }, [selectedPhoto]);

  // Khi dialog đóng bằng Esc hoặc nút Đóng, xóa photoId khỏi URL.
  const handleClose = () => {
    if (!searchParams.has('photoId')) return;

    const next = new URLSearchParams(searchParams);
    next.delete('photoId');
    setSearchParams(next);
  };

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

      <dialog
        ref={dialogRef}
        className="photo-dialog"
        aria-labelledby="gallery-dialog-title"
        onClose={handleClose}
      >
        {selectedPhoto && (
          <>
            <figure>
              <img
                src={selectedPhoto.src}
                alt={selectedPhoto.alt}
                width={selectedPhoto.width}
                height={selectedPhoto.height}
              />
              <figcaption>{selectedPhoto.caption}</figcaption>
            </figure>

            <h2 id="gallery-dialog-title">{selectedPhoto.title}</h2>

            <form method="dialog">
              <button type="submit">Đóng</button>
            </form>
          </>
        )}
      </dialog>
    </main>
  );
}
