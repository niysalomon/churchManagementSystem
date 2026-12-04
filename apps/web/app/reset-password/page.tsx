'use client';

import {
  Anchor,
  Button,
  Card,
  Container,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { apiFetch } from '@/services/api';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiFetch<{ message: string }>('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({
          phoneNumber,
          token,
          newPassword,
          confirmPassword,
        }),
      });
      notifications.show({
        title: 'Password Reset',
        message: res.message,
        color: 'green',
      });
      router.push('/login');
    } catch (err) {
      notifications.show({
        title: 'Reset Failed',
        message: err instanceof Error ? err.message : 'Unable to reset password',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <Container size={440} w="100%">
        <Title order={2} ta="center" mb="lg">
          Reset Password
        </Title>
        <Card withBorder shadow="sm" padding="xl" radius="md">
          <form onSubmit={handleSubmit}>
            <Stack gap="md">
              <TextInput
                label="Phone Number"
                placeholder="+250 788 000 001"
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.currentTarget.value)}
              />
              <TextInput
                label="Reset Token"
                required
                value={token}
                onChange={(e) => setToken(e.currentTarget.value)}
              />
              <PasswordInput
                label="New Password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.currentTarget.value)}
              />
              <PasswordInput
                label="Confirm New Password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.currentTarget.value)}
              />
              <Button type="submit" loading={loading} fullWidth>
                Reset Password
              </Button>
            </Stack>
          </form>
          <Text ta="center" size="sm" mt="md">
            <Anchor component={Link} href="/login">
              Back to Sign In
            </Anchor>
          </Text>
        </Card>
      </Container>
    </div>
  );
}
