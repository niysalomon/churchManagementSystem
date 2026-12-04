'use client';

import {
  Alert,
  Anchor,
  Button,
  Card,
  Code,
  Container,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import Link from 'next/link';
import React, { useState } from 'react';
import { apiFetch } from '@/services/api';

export default function ForgotPasswordPage() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    message: string;
    resetToken?: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiFetch<{ message: string; resetToken?: string }>(
        '/auth/forgot-password',
        {
          method: 'POST',
          body: JSON.stringify({ phoneNumber }),
        },
      );
      setResult(res);
    } catch (err) {
      notifications.show({
        title: 'Error',
        message: err instanceof Error ? err.message : 'Request failed',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <Container size={440} w="100%">
        <Title order={2} ta="center" mb="xs">
          Forgot Password
        </Title>
        <Text size="sm" c="dimmed" ta="center" mb="lg">
          Enter your registered phone number to request a password reset token.
        </Text>

        <Card withBorder shadow="sm" padding="xl" radius="md">
          {result ? (
            <Stack gap="md">
              <Alert color="blue" title="Reset Requested">
                {result.message}
              </Alert>
              {result.resetToken && (
                <Alert color="gray" title="Development Reset Token">
                  <Text size="xs" mb={4}>
                    Copy this token to reset your password:
                  </Text>
                  <Code block>{result.resetToken}</Code>
                </Alert>
              )}
              <Button
                component={Link}
                href={`/reset-password?phoneNumber=${encodeURIComponent(phoneNumber)}`}
              >
                Continue to Reset Password
              </Button>
            </Stack>
          ) : (
            <form onSubmit={handleSubmit}>
              <Stack gap="md">
                <TextInput
                  label="Phone Number"
                  placeholder="+250 788 000 001"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.currentTarget.value)}
                />
                <Button type="submit" loading={loading} fullWidth>
                  Request Reset Token
                </Button>
              </Stack>
            </form>
          )}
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
