'use client';

import {
  Alert,
  Anchor,
  Card,
  Container,
  Group,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconBuildingChurch, IconCheck } from '@tabler/icons-react';
import Link from 'next/link';
import React, { useState } from 'react';
import { ChristianRegistrationForm } from '@/components/ChristianRegistrationForm';
import { ChristianRegistrationValues } from '@/schemas';
import { apiFetch } from '@/services/api';

export default function RegisterPage() {
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleRegister = async (values: ChristianRegistrationValues) => {
    try {
      const res = await apiFetch<{ message: string }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      setSuccessMessage(res.message);
      notifications.show({
        title: 'Registration Submitted',
        message: res.message,
        color: 'green',
      });
    } catch (err) {
      notifications.show({
        title: 'Registration Failed',
        message: err instanceof Error ? err.message : 'Unable to register',
        color: 'red',
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <Container size="sm">
        <Stack align="center" mb="lg" gap="xs">
          <Group gap="xs">
            <IconBuildingChurch size={30} className="text-indigo-700" />
            <Title order={2}>Christian Self-Registration</Title>
          </Group>
          <Text size="sm" c="dimmed" ta="center">
            Complete the form below to register as a member of the church.
          </Text>
        </Stack>

        <Card withBorder shadow="sm" padding="xl" radius="md">
          {successMessage ? (
            <Stack gap="md">
              <Alert
                icon={<IconCheck size={18} />}
                title="Registration Received"
                color="green"
              >
                {successMessage}
              </Alert>
              <Group justify="center">
                <Anchor component={Link} href="/login" fw={600}>
                  Proceed to Login
                </Anchor>
              </Group>
            </Stack>
          ) : (
            <ChristianRegistrationForm mode="self" onSubmit={handleRegister} />
          )}

          <Text ta="center" size="sm" c="dimmed" mt="lg">
            Already registered?{' '}
            <Anchor component={Link} href="/login" fw={600}>
              Sign in here
            </Anchor>
          </Text>
        </Card>
      </Container>
    </div>
  );
}

