'use client';

import { Button, Group, Stack, Text } from '@mantine/core';
import { IconCamera, IconPhoto, IconTrash } from '@tabler/icons-react';
import React, { useRef } from 'react';

interface EventPhotoFieldProps {
  value: string | null | undefined;
  onChange: (value: string | null) => void;
  label?: string;
  placeholderText?: string;
}

function resizeEventPhotoToDataUrl(
  file: File,
  maxWidth = 1000,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function EventPhotoField({
  value,
  onChange,
  label = 'Event Photo (Optional)',
  placeholderText = 'Click to upload an optional banner image (JPG, PNG, WebP)',
}: EventPhotoFieldProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await resizeEventPhotoToDataUrl(file);
      onChange(dataUrl);
    } catch {
      // ignore invalid image
    }
  };

  const triggerPicker = () => {
    fileInputRef.current?.click();
  };

  return (
    <Stack gap="xs">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={handleFileChange}
      />

      <Group justify="space-between" align="center">
        <Text fw={600} size="sm">
          {label}
        </Text>
        <Group gap="xs">
          <Button
            type="button"
            variant="light"
            size="xs"
            leftSection={<IconPhoto size={14} />}
            onClick={triggerPicker}
          >
            {value ? 'Change Photo' : 'Upload Photo'}
          </Button>
          {value && (
            <Button
              type="button"
              variant="subtle"
              color="red"
              size="xs"
              leftSection={<IconTrash size={14} />}
              onClick={() => onChange(null)}
            >
              Remove
            </Button>
          )}
        </Group>
      </Group>

      <button
        type="button"
        onClick={triggerPicker}
        className="group relative flex h-44 w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 p-0 transition hover:border-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
      >
        {value ? (
          <>
            <img
              src={value}
              alt="Event preview"
              className="h-full w-full object-cover"
            />
            <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1.5 bg-slate-900/70 py-1.5 text-xs font-semibold text-white opacity-0 transition group-hover:opacity-100">
              <IconCamera size={14} />
              <span>Click to change event photo</span>
            </span>
          </>
        ) : (
          <Stack align="center" gap={4} c="dimmed">
            <IconPhoto size={28} />
            <Text size="xs" fw={500}>
              {placeholderText}
            </Text>
          </Stack>
        )}
      </button>
    </Stack>
  );
}

