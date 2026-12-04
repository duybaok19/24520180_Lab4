import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router';
import { describe, expect, it } from 'vitest';

import PhotoGalleryLayout from './PhotoGalleryLayout';
import { PHOTOS } from './photos';

function LocationDisplay() {
  const location = useLocation();

  return <output data-testid="location-search">{location.search}</output>;
}

function renderAt(url) {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <PhotoGalleryLayout />
      <LocationDisplay />
    </MemoryRouter>
  );
}

function getGalleryImages() {
  return screen.getAllByRole('img');
}

function getSearch() {
  return screen.getByTestId('location-search').textContent;
}

function getOpenDialog() {
  return document.querySelector('dialog[open]');
}

describe('PhotoGalleryLayout', () => {
  it('hiển thị đủ 12 ảnh tại /gallery và không có dialog mở', () => {
    renderAt('/gallery');

    expect(getGalleryImages()).toHaveLength(12);
    expect(getOpenDialog()).toBeNull();
  });

  it('lọc đúng 4 ảnh city và đánh dấu category đang chọn', () => {
    renderAt('/gallery?category=city');

    expect(getGalleryImages()).toHaveLength(4);
    expect(screen.getByRole('link', { name: 'city' })).toHaveAttribute(
      'aria-current',
      'true'
    );

    PHOTOS.filter((photo) => photo.category === 'city').forEach((photo) => {
      expect(screen.getByRole('img', { name: photo.alt })).toBeInTheDocument();
    });
  });

  it('category không hợp lệ thì hiển thị đủ 12 ảnh', () => {
    renderAt('/gallery?category=abc');

    expect(getGalleryImages()).toHaveLength(12);
  });

  it('bấm category khác thì cập nhật danh sách và URL, đồng thời bỏ photoId', async () => {
    const user = userEvent.setup();

    renderAt('/gallery?category=landscape&photoId=ph-05');

    await user.click(screen.getByRole('link', { name: 'city' }));

    expect(getGalleryImages()).toHaveLength(4);
    expect(getSearch()).toBe('?category=city');
    expect(getOpenDialog()).toBeNull();
    expect(screen.getByRole('link', { name: 'city' })).toHaveAttribute(
      'aria-current',
      'true'
    );
  });

  it('photoId hợp lệ thì mở dialog với tiêu đề tương ứng', () => {
    const photo = PHOTOS.find((item) => item.id === 'ph-05');

    renderAt('/gallery?photoId=ph-05');

    const dialog = screen.getByRole('dialog');

    expect(dialog).toHaveAttribute('open');
    expect(
      within(dialog).getByRole('heading', { name: photo.title })
    ).toBeInTheDocument();
  });

  it('đóng dialog thì giữ category và xóa photoId khỏi URL', () => {
    renderAt('/gallery?category=city&photoId=ph-05');

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('open');
    expect(
      within(dialog).getByRole('button', { name: /đóng/i })
    ).toBeInTheDocument();

    // jsdom không cài hành vi đóng của <form method="dialog">, nên gọi close() trực tiếp.
    act(() => {
      dialog.close();
    });

    expect(getOpenDialog()).toBeNull();
    expect(getSearch()).toBe('?category=city');
  });

  it('photoId không tồn tại thì không mở dialog và không gây lỗi', () => {
    renderAt('/gallery?photoId=ph-999');

    expect(getGalleryImages()).toHaveLength(12);
    expect(getOpenDialog()).toBeNull();
  });

  it('bấm ảnh trong lưới thì mở dialog, thêm photoId và giữ category', async () => {
    const user = userEvent.setup();
    const photo = PHOTOS.find((item) => item.id === 'ph-05');

    renderAt('/gallery?category=city');

    await user.click(screen.getByRole('img', { name: photo.alt }));

    const params = new URLSearchParams(getSearch());
    expect(params.get('photoId')).toBe(photo.id);
    expect(params.get('category')).toBe('city');

    const dialog = screen.getByRole('dialog');

    expect(dialog).toHaveAttribute('open');
    expect(
      within(dialog).getByRole('heading', { name: photo.title })
    ).toBeInTheDocument();
  });
});