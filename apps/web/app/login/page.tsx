'use client';

import {
  Alert,
  Anchor,
  Button,
  Card,
  Container,
  Group,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { zodResolver } from '@hookform/resolvers/zod';
import { notifications } from '@mantine/notifications';
import { IconBuildingChurch, IconInfoCircle } from '@tabler/icons-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/hooks/useAuth';
import { LoginValues, loginSchema } from '@/schemas';
import { UserRole } from '@/types';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [redirectPath, setRedirectPath] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const rawRedirect = new URLSearchParams(window.location.search).get(
      'redirect',
    );
    if (rawRedirect && rawRedirect.startsWith('/')) {
      setRedirectPath(rawRedirect);
    }
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginValues) => {
    try {
      const user = await login(values.phoneNumber, values.password);
      notifications.show({
        title: 'Welcome back',
        message: `Signed in as ${user.firstName} ${user.lastName}`,
        color: 'green',
      });
      if (redirectPath) {
        router.push(redirectPath);
      } else {
        router.push(user.role === UserRole.ADMIN ? '/admin' : '/dashboard');
      }
    } catch (err) {
      notifications.show({
        title: 'Sign In Failed',
        message: err instanceof Error ? err.message : 'Invalid credentials',
        color: 'red',
      });
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <Container size={440} w="100%">
        <Stack align="center" mb="lg" gap="xs">
          <Group gap="xs">
            <IconBuildingChurch size={32} className="text-indigo-700" />
            <Title order={2}>Sign In</Title>
          </Group>
          <Text size="sm" c="dimmed">
            Access your Christian dashboard or Admin portal
          </Text>
        </Stack>

        <Card withBorder shadow="sm" padding="xl" radius="md">
          {redirectPath?.startsWith('/facilities') && (
            <Alert
              icon={<IconInfoCircle size={16} />}
              color="indigo"
              variant="light"
              mb="md"
            >
              Please sign in first to book a church facility.
            </Alert>
          )}
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack gap="md">
              <TextInput
                label="Phone Number"
                placeholder="+250 788 000 001"
                required
                {...register('phoneNumber')}
                error={errors.phoneNumber?.message}
              />

              <PasswordInput
                label="Password"
                placeholder="Your password"
                required
                {...register('password')}
                error={errors.password?.message}
              />

              <Group justify="flex-end">
                <Anchor component={Link} href="/forgot-password" size="sm">
                  Forgot password?
                </Anchor>
              </Group>

              <Button type="submit" loading={isSubmitting} fullWidth size="md">
                Sign In
              </Button>
            </Stack>
          </form>

          <Text ta="center" size="sm" c="dimmed" mt="lg">
            New to the church?{' '}
            <Anchor component={Link} href="/register" fw={600}>
              Register here
            </Anchor>
          </Text>
        </Card>
      </Container>
    </div>
  );
}

