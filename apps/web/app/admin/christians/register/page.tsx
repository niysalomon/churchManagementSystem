'use client';

import { Button, Card, Group, Stack, Text, Title } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconArrowLeft } from '@tabler/icons-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React from 'react';
import { AppShellLayout } from '@/components/AppShellLayout';
import { ChristianRegistrationForm } from '@/components/ChristianRegistrationForm';
import { ChristianRegistrationValues } from '@/schemas';
import { apiFetch } from '@/services/api';
import { Christian } from '@/types';

export default function AdminRegisterChristianPage() {
  const router = useRouter();

  const handleCreate = async (values: ChristianRegistrationValues) => {
    try {
      const created = await apiFetch<Christian>('/christians', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      notifications.show({
        title: 'Christian Registered',
        message: `${created.firstName} ${created.lastName} has been registered.`,
        color: 'green',
      });
      router.push(`/admin/christians/${created.id}`);
    } catch (err) {
      notifications.show({
        title: 'Registration Failed',
        message: err instanceof Error ? err.message : 'Unable to register',
        color: 'red',
      });
    }
  };

  return (
    <AppShellLayout requireAdmin>
      <Stack gap="md" maw={720}>
        <Group>
          <Button
            component={Link}
            href="/admin/christians"
            variant="subtle"
            leftSection={<IconArrowLeft size={16} />}
          >
            Back to List
          </Button>
        </Group>

        <div>
          <Title order={2}>Register New Christian</Title>
          <Text size="sm" c="dimmed">
            Register a Christian on behalf of the church and assign their
            homecell and initial status.
          </Text>
        </div>

        <Card withBorder padding="xl" radius="md">
          <ChristianRegistrationForm mode="admin" onSubmit={handleCreate} />
        </Card>
      </Stack>
    </AppShellLayout>
  );
}

