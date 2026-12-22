'use client';

import {
  ActionIcon,
  Alert,
  Badge,
  Button,
  Card,
  FileButton,
  Group,
  Image,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  IconAlertCircle,
  IconDatabase,
  IconPhoto,
  IconPhotoPlus,
  IconTrash,
  IconUpload,
} from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import React, { useRef, useState } from 'react';
import { AppShellLayout } from '@/components/AppShellLayout';
import { useAuth } from '@/hooks/useAuth';
import { apiFetch } from '@/services/api';
import { GallerySummaryResponse } from '@/types';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  if (bytes < 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export default function GalleryManagementPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const resetFileRef = useRef<() => void>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const isItUser = user?.otherRole?.trim().toUpperCase() === 'IT';

  const { data: gallery, isLoading } = useQuery({
    queryKey: ['gallery-summary'],
    queryFn: () => apiFetch<GallerySummaryResponse>('/media/gallery'),
    enabled: Boolean(isItUser),
  });

  const uploadMutation = useMutation({
    mutationFn: async (files: File[]) => {
      let uploadedCount = 0;
      let totalCount = 0;
      let totalBytes = 0;

      // Upload one file per request so multi-photo uploads stay under Next.js proxy limits
      for (const file of files) {
        const formData = new FormData();
        formData.append('files', file);
        const res = await apiFetch<{
          uploaded: unknown[];
          totalCount: number;
          totalBytes: number;
        }>('/media/gallery/upload', {
          method: 'POST',
          body: formData,
        });
        uploadedCount += res.uploaded.length;
        totalCount = res.totalCount;
        totalBytes = res.totalBytes;
      }

      return { uploadedCount, totalCount, totalBytes };
    },
    onSuccess: (res) => {
      notifications.show({
        title: 'Photos Uploaded',
        message: `${res.uploadedCount} photo(s) uploaded to the gallery.`,
        color: 'green',
      });
      setSelectedFiles([]);
      resetFileRef.current?.();
      queryClient.invalidateQueries({ queryKey: ['gallery-summary'] });
      queryClient.invalidateQueries({ queryKey: ['public-gallery-photos'] });
    },
    onError: (err) => {
      notifications.show({
        title: 'Upload Failed',
        message:
          err instanceof Error ? err.message : 'Unable to upload photos.',
        color: 'red',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/media/gallery/${id}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      notifications.show({
        title: 'Photo Deleted',
        message: 'Photo permanently removed from storage and database.',
        color: 'orange',
      });
      queryClient.invalidateQueries({ queryKey: ['gallery-summary'] });
      queryClient.invalidateQueries({ queryKey: ['public-gallery-photos'] });
    },
    onError: (err) => {
      notifications.show({
        title: 'Delete Failed',
        message:
          err instanceof Error ? err.message : 'Unable to delete photo.',
        color: 'red',
      });
    },
  });

  const handleFilesSelected = (files: File[]) => {
    if (!files || files.length === 0) return;

    const valid: File[] = [];
    const errors: string[] = [];

    for (const file of files) {
      if (!ALLOWED_TYPES.has(file.type)) {
        errors.push(`"${file.name}" is not JPG, PNG, or WebP.`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        errors.push(`"${file.name}" exceeds the 5 MB size limit.`);
        continue;
      }
      valid.push(file);
    }

    if (errors.length > 0) {
      notifications.show({
        title: 'Some files were skipped',
        message: errors.join(' '),
        color: 'yellow',
      });
    }

    if (valid.length > 0) {
      setSelectedFiles(valid);
    }
  };

  return (
    <AppShellLayout>
      {!isItUser ? (
        <Alert
          icon={<IconAlertCircle size={18} />}
          title="Access Restricted"
          color="red"
          variant="light"
        >
          Only users assigned the <strong>IT</strong> role can access the Media
          Gallery management workspace.
        </Alert>
      ) : (
        <Stack gap="lg">
          <Group justify="space-between" align="flex-end" wrap="wrap">
            <div>
              <Group gap="xs" mb={4}>
                <IconPhoto size={22} className="text-indigo-700" />
                <Title order={2}>Media Gallery</Title>
              </Group>
              <Text size="sm" c="dimmed">
                Upload and manage public church gallery photos. Photos older
                than 7 days are automatically removed daily.
              </Text>
            </div>
          </Group>

          {/* Storage Summary */}
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
            <Card withBorder padding="md" radius="md">
              <Group justify="space-between">
                <div>
                  <Text size="xs" tt="uppercase" fw={700} c="dimmed">
                    Total Photos
                  </Text>
                  <Title order={3} mt={4}>
                    {gallery?.totalCount ?? 0}
                  </Title>
                </div>
                <ThemeIcon size="lg" radius="md" variant="light" color="indigo">
                  <IconPhoto size={20} />
                </ThemeIcon>
              </Group>
            </Card>

            <Card withBorder padding="md" radius="md">
              <Group justify="space-between">
                <div>
                  <Text size="xs" tt="uppercase" fw={700} c="dimmed">
                    Cumulative Storage Used
                  </Text>
                  <Title order={3} mt={4}>
                    {formatBytes(gallery?.totalBytes ?? 0)}
                  </Title>
                </div>
                <ThemeIcon size="lg" radius="md" variant="light" color="teal">
                  <IconDatabase size={20} />
                </ThemeIcon>
              </Group>
            </Card>
          </SimpleGrid>

          {/* Upload Card */}
          <Card withBorder padding="lg" radius="md">
            <Stack gap="sm">
              <Group justify="space-between" align="center" wrap="wrap">
                <div>
                  <Text fw={600}>Upload Gallery Photos</Text>
                  <Text size="xs" c="dimmed">
                    Select one or multiple images (JPG, PNG, WebP — max 5 MB per
                    photo).
                  </Text>
                </div>
                <Group gap="sm">
                  <FileButton
                    resetRef={resetFileRef}
                    onChange={handleFilesSelected}
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                  >
                    {(props) => (
                      <Button
                        {...props}
                        variant="light"
                        leftSection={<IconPhotoPlus size={16} />}
                      >
                        Select Photos
                      </Button>
                    )}
                  </FileButton>
                  <Button
                    color="indigo"
                    leftSection={<IconUpload size={16} />}
                    disabled={selectedFiles.length === 0}
                    loading={uploadMutation.isPending}
                    onClick={() => uploadMutation.mutate(selectedFiles)}
                  >
                    Upload
                    {selectedFiles.length > 0
                      ? ` (${selectedFiles.length})`
                      : ''}
                  </Button>
                </Group>
              </Group>

              {selectedFiles.length > 0 && (
                <Paper withBorder p="xs" radius="sm" bg="slate.0">
                  <Group gap="xs" wrap="wrap">
                    <Text size="xs" fw={600}>
                      Ready to upload:
                    </Text>
                    {selectedFiles.map((file, idx) => (
                      <Badge key={`${file.name}-${idx}`} variant="light">
                        {file.name} ({formatBytes(file.size)})
                      </Badge>
                    ))}
                  </Group>
                </Paper>
              )}
            </Stack>
          </Card>

          {/* Photo Grid */}
          {isLoading ? (
            <Card withBorder padding="xl" radius="md">
              <Text size="sm" c="dimmed" ta="center">
                Loading gallery photos...
              </Text>
            </Card>
          ) : !gallery || gallery.photos.length === 0 ? (
            <Card withBorder padding="xl" radius="md">
              <Stack align="center" gap="xs" py="md">
                <IconPhoto size={36} className="text-slate-400" />
                <Text size="sm" c="dimmed">
                  No gallery photos uploaded yet. Select photos above to get
                  started.
                </Text>
              </Stack>
            </Card>
          ) : (
            <SimpleGrid cols={{ base: 1, sm: 2, md: 3, lg: 4 }} spacing="md">
              {gallery.photos.map((photo) => (
                <Card key={photo.id} withBorder padding="sm" radius="md">
                  <Card.Section>
                    <Image
                      src={photo.url}
                      alt={photo.originalName}
                      h={180}
                      fit="cover"
                    />
                  </Card.Section>
                  <Stack gap={4} mt="sm">
                    <Group justify="space-between" wrap="nowrap" gap="xs">
                      <Text size="sm" fw={600} truncate="end">
                        {photo.originalName}
                      </Text>
                      <ActionIcon
                        color="red"
                        variant="light"
                        size="sm"
                        aria-label={`Delete ${photo.originalName}`}
                        loading={
                          deleteMutation.isPending &&
                          deleteMutation.variables === photo.id
                        }
                        onClick={() => deleteMutation.mutate(photo.id)}
                      >
                        <IconTrash size={14} />
                      </ActionIcon>
                    </Group>
                    <Group justify="space-between">
                      <Text size="xs" c="dimmed">
                        {formatBytes(photo.sizeBytes)}
                      </Text>
                      <Text size="xs" c="dimmed">
                        {new Date(photo.uploadedAt).toLocaleDateString()}
                      </Text>
                    </Group>
                  </Stack>
                </Card>
              ))}
            </SimpleGrid>
          )}
        </Stack>
      )}
    </AppShellLayout>
  );
}

