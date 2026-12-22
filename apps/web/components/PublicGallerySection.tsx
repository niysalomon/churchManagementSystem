'use client';

import {
  ActionIcon,
  Button,
  Card,
  Container,
  Group,
  Image,
  Modal,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import {
  IconChevronLeft,
  IconChevronRight,
  IconDownload,
  IconPhoto,
} from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import React, { useEffect, useRef, useState } from 'react';
import { apiFetch } from '@/services/api';
import { GalleryPhoto } from '@/types';

export function PublicGallerySection() {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const { data: photos = [], isLoading } = useQuery({
    queryKey: ['public-gallery-photos'],
    queryFn: () => apiFetch<GalleryPhoto[]>('/media/photos'),
  });

  useEffect(() => {
    if (lightboxIndex === null || photos.length === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % photos.length,
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length,
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, photos.length]);

  const scrollStrip = (direction: 'left' | 'right') => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const offset = direction === 'left' ? -320 : 320;
    el.scrollBy({ left: offset, behavior: 'smooth' });
  };

  const activePhoto =
    lightboxIndex !== null && photos[lightboxIndex]
      ? photos[lightboxIndex]
      : null;

  return (
    <section
      id="gallery"
      className="border-t border-slate-200 bg-white py-16"
    >
      <Container size="xl">
        <Group justify="space-between" align="flex-end" mb="xl" wrap="wrap">
          <div>
            <Group gap="xs" mb="xs">
              <IconPhoto size={18} className="text-indigo-700" />
              <Text size="xs" fw={800} tt="uppercase" c="indigo">
                Parish Media Gallery
              </Text>
            </Group>
            <Title order={2} className="font-serif text-3xl text-[#15294b]">
              Recent Parish Moments
            </Title>
          </div>

          {photos.length > 0 && (
            <Group gap="xs">
              <ActionIcon
                variant="light"
                color="indigo"
                size="lg"
                radius="xl"
                aria-label="Scroll gallery left"
                onClick={() => scrollStrip('left')}
              >
                <IconChevronLeft size={18} />
              </ActionIcon>
              <ActionIcon
                variant="light"
                color="indigo"
                size="lg"
                radius="xl"
                aria-label="Scroll gallery right"
                onClick={() => scrollStrip('right')}
              >
                <IconChevronRight size={18} />
              </ActionIcon>
            </Group>
          )}
        </Group>

        {isLoading ? (
          <Card withBorder padding="xl" radius="md" bg="slate.0">
            <Text size="sm" c="dimmed" ta="center">
              Loading gallery photos...
            </Text>
          </Card>
        ) : photos.length === 0 ? (
          <Card withBorder padding="xl" radius="md" bg="slate.0">
            <Stack align="center" gap="xs" py="sm">
              <IconPhoto size={34} className="text-slate-400" />
              <Text fw={600} size="sm">
                No gallery photos available right now
              </Text>
              <Text size="xs" c="dimmed">
                Photos uploaded by the parish media team will appear here.
              </Text>
            </Stack>
          </Card>
        ) : (
          <div
            ref={scrollContainerRef}
            className="flex gap-3 overflow-x-auto pb-2 scroll-smooth"
          >
            {photos.map((photo, index) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setLightboxIndex(index)}
                className="group relative h-28 w-40 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                aria-label={`View ${photo.originalName}`}
              >
                <img
                  src={photo.url}
                  alt={photo.originalName}
                  className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                />
              </button>
            ))}
          </div>
        )}
      </Container>

      <Modal
        opened={activePhoto !== null}
        onClose={() => setLightboxIndex(null)}
        size="xl"
        centered
        title={
          activePhoto ? (
            <Group gap="xs">
              <Text fw={600} size="sm" truncate="end" maw={360}>
                {activePhoto.originalName}
              </Text>
              <Text size="xs" c="dimmed">
                ({(lightboxIndex ?? 0) + 1} / {photos.length})
              </Text>
            </Group>
          ) : null
        }
      >
        {activePhoto && (
          <Stack gap="sm">
            <div className="relative flex items-center justify-center rounded-md bg-slate-950/90 p-2">
              {photos.length > 1 && (
                <ActionIcon
                  variant="filled"
                  color="dark"
                  size="lg"
                  radius="xl"
                  aria-label="Previous photo"
                  className="absolute left-3 z-10 opacity-85 hover:opacity-100"
                  onClick={() =>
                    setLightboxIndex((prev) =>
                      prev === null
                        ? 0
                        : (prev - 1 + photos.length) % photos.length,
                    )
                  }
                >
                  <IconChevronLeft size={20} />
                </ActionIcon>
              )}

              <Image
                src={activePhoto.url}
                alt={activePhoto.originalName}
                mah="70vh"
                fit="contain"
                radius="sm"
              />

              {photos.length > 1 && (
                <ActionIcon
                  variant="filled"
                  color="dark"
                  size="lg"
                  radius="xl"
                  aria-label="Next photo"
                  className="absolute right-3 z-10 opacity-85 hover:opacity-100"
                  onClick={() =>
                    setLightboxIndex((prev) =>
                      prev === null ? 0 : (prev + 1) % photos.length,
                    )
                  }
                >
                  <IconChevronRight size={20} />
                </ActionIcon>
              )}
            </div>

            <Group justify="space-between" wrap="wrap" gap="xs">
              <Text size="xs" c="dimmed">
                Uploaded on{' '}
                {new Date(activePhoto.uploadedAt).toLocaleDateString()}
              </Text>
              <Group gap="xs">
                <Button
                  component="a"
                  href={`${activePhoto.url}?download=1`}
                  download={activePhoto.originalName}
                  size="xs"
                  variant="light"
                  color="indigo"
                  leftSection={<IconDownload size={14} />}
                >
                  Download
                </Button>
                {photos.length > 1 && (
                  <>
                    <ActionIcon
                      variant="light"
                      color="indigo"
                      aria-label="Previous photo"
                      onClick={() =>
                        setLightboxIndex((prev) =>
                          prev === null
                            ? 0
                            : (prev - 1 + photos.length) % photos.length,
                        )
                      }
                    >
                      <IconChevronLeft size={16} />
                    </ActionIcon>
                    <ActionIcon
                      variant="light"
                      color="indigo"
                      aria-label="Next photo"
                      onClick={() =>
                        setLightboxIndex((prev) =>
                          prev === null ? 0 : (prev + 1) % photos.length,
                        )
                      }
                    >
                      <IconChevronRight size={16} />
                    </ActionIcon>
                  </>
                )}
              </Group>
            </Group>
          </Stack>
        )}
      </Modal>
    </section>
  );
}

