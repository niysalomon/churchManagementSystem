'use client';

import {
  Badge,
  Button,
  Card,
  Grid,
  Group,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import {
  IconAward,
  IconDownload,
  IconHomeHeart,
  IconUser,
} from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import React from 'react';
import { AppShellLayout } from '@/components/AppShellLayout';
import { useAuth } from '@/hooks/useAuth';
import { apiFetch, downloadPdfFile } from '@/services/api';
import {
  CertificateStatus,
  ChristianCertificate,
  ProfileStatus,
} from '@/types';

const STATUS_COLORS: Record<ProfileStatus, string> = {
  [ProfileStatus.ACTIVE]: 'green',
  [ProfileStatus.PENDING]: 'yellow',
  [ProfileStatus.INACTIVE]: 'gray',
  [ProfileStatus.SUSPENDED]: 'red',
};

export default function ChristianDashboardPage() {
  const { user } = useAuth();

  const { data: certificates } = useQuery({
    queryKey: ['my-certificates', user?.id],
    queryFn: () =>
      apiFetch<ChristianCertificate[]>(`/certificates/christians/${user?.id}`),
    enabled: !!user?.id,
  });

  const activeCert = certificates?.find(
    (c) =>
      c.certificateStatus === CertificateStatus.ISSUED ||
      c.certificateStatus === CertificateStatus.REISSUED,
  );

  return (
    <AppShellLayout>
      <Stack gap="lg">
        <Group justify="space-between" align="flex-end">
          <div>
            <Title order={2}>
              Welcome, {user?.firstName} {user?.lastName}
            </Title>
            <Text c="dimmed" size="sm">
              Registration Number: {user?.registrationNumber}
            </Text>
          </div>
          {user && (
            <Badge
              size="lg"
              color={STATUS_COLORS[user.profileStatus]}
              variant="light"
            >
              Status: {user.profileStatus}
            </Badge>
          )}
        </Group>

        <Grid>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <Card withBorder padding="lg" radius="md" h="100%">
              <Group mb="sm">
                <ThemeIcon size="lg" variant="light" color="indigo">
                  <IconUser size={20} />
                </ThemeIcon>
                <Title order={4}>My Profile</Title>
              </Group>
              <Stack gap={6} mb="md">
                <Text size="sm">
                  <strong>Email:</strong> {user?.email || 'Not provided'}
                </Text>
                <Text size="sm">
                  <strong>Phone:</strong> {user?.phoneNumber}
                </Text>
                <Text size="sm">
                  <strong>Joined:</strong>{' '}
                  {user?.createdAt
                    ? new Date(user.createdAt).toLocaleDateString()
                    : '-'}
                </Text>
              </Stack>
              <Button component={Link} href="/profile" variant="light" fullWidth>
                View & Edit Profile
              </Button>
            </Card>
          </Grid.Col>

          <Grid.Col span={{ base: 12, md: 4 }}>
            <Card withBorder padding="lg" radius="md" h="100%">
              <Group mb="sm">
                <ThemeIcon size="lg" variant="light" color="teal">
                  <IconHomeHeart size={20} />
                </ThemeIcon>
                <Title order={4}>Assigned Homecell</Title>
              </Group>
              {user?.homecell ? (
                <Stack gap={6}>
                  <Text fw={600}>{user.homecell.name}</Text>
                  <Text size="sm" c="dimmed">
                    {user.homecell.location}
                  </Text>
                  <Text size="sm">
                    <strong>Leader:</strong> {user.homecell.leaderName}
                  </Text>
                  <Text size="sm">
                    <strong>Leader Phone:</strong> {user.homecell.leaderPhone}
                  </Text>
                </Stack>
              ) : (
                <Text size="sm" c="dimmed">
                  You have not been assigned to a homecell yet.
                </Text>
              )}
            </Card>
          </Grid.Col>

          <Grid.Col span={{ base: 12, md: 4 }}>
            <Card withBorder padding="lg" radius="md" h="100%">
              <Group mb="sm">
                <ThemeIcon size="lg" variant="light" color="amber">
                  <IconAward size={20} />
                </ThemeIcon>
                <Title order={4}>Registration Certificate</Title>
              </Group>
              {activeCert ? (
                <Stack gap="sm">
                  <Text size="sm">
                    <strong>Certificate No:</strong>{' '}
                    {activeCert.certificateNumber}
                  </Text>
                  <Text size="sm">
                    <strong>Issued:</strong>{' '}
                    {new Date(activeCert.issueDate).toLocaleDateString()}
                  </Text>
                  <Group grow>
                    <Button
                      component={Link}
                      href={`/certificates/${activeCert.id}`}
                      variant="light"
                    >
                      Preview
                    </Button>
                    <Button
                      leftSection={<IconDownload size={16} />}
                      onClick={() =>
                        downloadPdfFile(
                          `/certificates/${activeCert.id}/pdf`,
                          `${activeCert.certificateNumber}.pdf`,
                        )
                      }
                    >
                      PDF
                    </Button>
                  </Group>
                </Stack>
              ) : (
                <Text size="sm" c="dimmed">
                  Your registration certificate has not been issued yet. Please
                  contact a church administrator.
                </Text>
              )}
            </Card>
          </Grid.Col>
        </Grid>
      </Stack>
    </AppShellLayout>
  );
}

