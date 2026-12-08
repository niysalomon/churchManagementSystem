'use client';

import { Avatar, Button, Group, Stack, Text } from '@mantine/core';
import { IconCamera, IconPhoto, IconTrash } from '@tabler/icons-react';
import React, { useRef } from 'react';

interface ProfilePictureFieldProps {
  value: string | null | undefined;
  onChange: (value: string | null) => void;
  initials?: string;
}

function resizeImageToDataUrl(file: File, maxSize = 400): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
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
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function ProfilePictureField({
  value,
  onChange,
  initials = 'CH',
}: ProfilePictureFieldProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      onChange(dataUrl);
    } catch {
      // ignore invalid image
    }
  };

  const triggerPicker = () => {
    fileInputRef.current?.click();
  };

  return (
    <Group align="center" gap="lg" wrap="wrap">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={handleFileChange}
      />

      <button
        type="button"
        onClick={triggerPicker}
        title="Click to upload or change profile photo"
        className="group relative flex h-32 w-32 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-indigo-300 bg-slate-50 p-0 transition hover:border-indigo-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
      >
        <Avatar
          src={value || undefined}
          size={124}
          radius="md"
          color="indigo"
          className="h-full w-full"
        >
          {initials}
        </Avatar>
        <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-slate-900/70 py-1.5 text-[11px] font-semibold text-white opacity-90 transition group-hover:bg-indigo-900/85 group-hover:opacity-100">
          <IconCamera size={13} />
          <span>{value ? 'Change Photo' : 'Upload Photo'}</span>
        </span>
      </button>

      <Stack gap={6} flex={1} miw={200}>
        <Text fw={600} size="sm">
          Profile Picture (Optional)
        </Text>
        <Text size="xs" c="dimmed">
          Click the photo on the left to choose a JPG, PNG, or WebP portrait.
          It will appear on your profile and official church certificates.
        </Text>
        <Group gap="xs" mt={4}>
          <Button
            type="button"
            variant="light"
            size="xs"
            leftSection={<IconPhoto size={14} />}
            onClick={triggerPicker}
          >
            {value ? 'Choose Another Photo' : 'Select Photo'}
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
      </Stack>
    </Group>
  );
}
