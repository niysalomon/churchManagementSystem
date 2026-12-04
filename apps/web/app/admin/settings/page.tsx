'use client';

import {
  Button,
  Card,
  FileInput,
  Stack,
  Switch,
  Text,
  TextInput,
  Textarea,
  Title,
} from '@mantine/core';
import { zodResolver } from '@hookform/resolvers/zod';
import { notifications } from '@mantine/notifications';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import React, { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { AppShellLayout } from '@/components/AppShellLayout';
import { ChurchSettingsValues, churchSettingsSchema } from '@/schemas';
import { apiFetch } from '@/services/api';
import { ChurchSettings } from '@/types';

export default function AdminChurchSettingsPage() {
  const queryClient = useQueryClient();

  const { data: settings } = useQuery({
    queryKey: ['church-settings'],
    queryFn: () => apiFetch<ChurchSettings>('/church-settings'),
  });

  const form = useForm<ChurchSettingsValues>({
    resolver: zodResolver(churchSettingsSchema),
    defaultValues: {
      churchName: '',
      churchLogoUrl: null,
      churchAddress: '',
      churchContactInfo: '',
      authorizedLeaderName: '',
      authorizedLeaderPosition: '',
      certificateFooterText: '',
      requireRegistrationApproval: true,
    },
  });

  useEffect(() => {
    if (settings) {
      form.reset({
        churchName: settings.churchName,
        churchLogoUrl: settings.churchLogoUrl,
        churchAddress: settings.churchAddress,
        churchContactInfo: settings.churchContactInfo,
        authorizedLeaderName: settings.authorizedLeaderName,
        authorizedLeaderPosition: settings.authorizedLeaderPosition,
        certificateFooterText: settings.certificateFooterText || '',
        requireRegistrationApproval: settings.requireRegistrationApproval,
      });
    }
  }, [settings, form]);

  const mutation = useMutation({
    mutationFn: (values: ChurchSettingsValues) =>
      apiFetch<ChurchSettings>('/church-settings', {
        method: 'PUT',
        body: JSON.stringify(values),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['church-settings'] });
      notifications.show({
        title: 'Settings Saved',
        message: 'Church branding and registration policy updated.',
        color: 'green',
      });
    },
    onError: (err) => {
      notifications.show({
        title: 'Error',
        message: err instanceof Error ? err.message : 'Unable to save settings',
        color: 'red',
      });
    },
  });

  const handleLogoUpload = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        form.setValue('churchLogoUrl', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <AppShellLayout requireAdmin>
      <Stack gap="md" maw={720}>
        <div>
          <Title order={2}>Church Settings & Certificate Configuration</Title>
          <Text size="sm" c="dimmed">
            Configure church details, official logo, authorized signatory, and
            self-registration approval policy.
          </Text>
        </div>

        <Card withBorder padding="xl" radius="md">
          <form onSubmit={form.handleSubmit((v) => mutation.mutate(v))}>
            <Stack gap="md">
              <TextInput
                label="Church Name"
                required
                {...form.register('churchName')}
                error={form.formState.errors.churchName?.message}
              />
              <FileInput
                label="Church Logo (PNG/JPG)"
                placeholder="Upload church logo for certificates"
                accept="image/png,image/jpeg"
                onChange={handleLogoUpload}
              />
              <TextInput
                label="Church Address"
                required
                {...form.register('churchAddress')}
                error={form.formState.errors.churchAddress?.message}
              />
              <TextInput
                label="Church Contact Information"
                required
                {...form.register('churchContactInfo')}
                error={form.formState.errors.churchContactInfo?.message}
              />
              <TextInput
                label="Authorized Leader Name"
                required
                {...form.register('authorizedLeaderName')}
                error={form.formState.errors.authorizedLeaderName?.message}
              />
              <TextInput
                label="Authorized Leader Position / Title"
                required
                {...form.register('authorizedLeaderPosition')}
                error={form.formState.errors.authorizedLeaderPosition?.message}
              />
              <Textarea
                label="Certificate Footer Text"
                rows={3}
                {...form.register('certificateFooterText')}
              />
              <Controller
                name="requireRegistrationApproval"
                control={form.control}
                render={({ field }) => (
                  <Switch
                    label="Require administrator approval for self-registered Christians"
                    checked={field.value}
                    onChange={(e) => field.onChange(e.currentTarget.checked)}
                  />
                )}
              />
              <Button type="submit" loading={mutation.isPending} mt="xs">
                Save Church Settings
              </Button>
            </Stack>
          </form>
        </Card>
      </Stack>
    </AppShellLayout>
  );
}

