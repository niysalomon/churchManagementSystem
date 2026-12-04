'use client';

import { Avatar, Button, FileInput, Group, Stack, Text } from '@mantine/core';
import { IconPhoto, IconTrash } from '@tabler/icons-react';
import React from 'react';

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
  const handleFileChange = async (file: File | null) => {
    if (!file) return;
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      onChange(dataUrl);
    } catch {
      // ignore invalid image
    }
  };

  return (
    <Group align="center" gap="md" wrap="nowrap">
      <Avatar
        src={value || undefined}
        size={64}
        radius="md"
        color="indigo"
        className="border border-slate-200"
      >
        {initials}
      </Avatar>

      <Stack gap={4} flex={1}>
        <FileInput
          label="Profile Picture (Optional)"
          placeholder="Upload JPG, PNG, or WebP"
          accept="image/png,image/jpeg,image/webp"
          leftSection={<IconPhoto size={16} />}
          onChange={handleFileChange}
          clearable={false}
        />
        <Group justify="space-between">
          <Text size="xs" c="dimmed">
            Optional portrait shown on your profile and church certificates.
          </Text>
          {value && (
            <Button
              variant="subtle"
              color="red"
              size="compact-xs"
              leftSection={<IconTrash size={12} />}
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

