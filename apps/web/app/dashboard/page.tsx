'use client';

import {
  Alert,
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
import { notifications } from '@mantine/notifications';
import {
  IconAward,
  IconBuilding,
  IconCalendarPlus,
  IconClipboardCheck,
  IconClipboardList,
  IconClockHour4,
  IconDownload,
  IconHomeHeart,
  IconSend,
  IconUser,
} from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import React from 'react';
import { AppShellLayout } from '@/components/AppShellLayout';
import { useAuth } from '@/hooks/useAuth';
import { apiFetch, downloadPdfFile } from '@/services/api';
import {
  AttendanceGroupSummary,
  CertificateStatus,
  ChristianCertificate,
  MyAttendanceResponse,
  ProfileStatus,
} from '@/types';

const STATUS_COLORS: Record<ProfileStatus, string> = {
  [ProfileStatus.ACTIVE]: 'green',
  [ProfileStatus.PENDING]: 'yellow',
  [ProfileStatus.INACTIVE]: 'gray',
  [ProfileStatus.SUSPENDED]: 'red',
};

function getDownloadExpiryDate(cert: ChristianCertificate): Date | null {
  if (cert.downloadExpiresAt) {
    return new Date(cert.downloadExpiresAt);
  }
  if (cert.issueDate) {
    const d = new Date(cert.issueDate);
    d.setMonth(d.getMonth() + 6);
    return d;
  }
  return null;
}

export default function ChristianDashboardPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: certificates } = useQuery({
    queryKey: ['my-certificates', user?.id],
    queryFn: () =>
      apiFetch<ChristianCertificate[]>(`/certificates/christians/${user?.id}`),
    enabled: !!user?.id,
  });

  const { data: myGroups = [] } = useQuery({
    queryKey: ['my-attendance-groups', user?.id],
    queryFn: () => apiFetch<AttendanceGroupSummary[]>('/attendance/groups/my'),
    enabled: !!user?.id,
  });

  const { data: myAttendance } = useQuery({
    queryKey: ['my-own-attendance', user?.id],
    queryFn: () => apiFetch<MyAttendanceResponse>('/attendance/my'),
    enabled: !!user?.id,
  });

  const applyMutation = useMutation({
    mutationFn: () =>
      apiFetch<ChristianCertificate>('/certificates/apply', {
        method: 'POST',
      }),
    onSuccess: () => {
      notifications.show({
        title: 'Application Submitted',
        message:
          'Your certificate request has been sent to the church administrator for approval.',
        color: 'green',
      });
      queryClient.invalidateQueries({ queryKey: ['my-certificates', user?.id] });
    },
    onError: (err) => {
      notifications.show({
        title: 'Application Failed',
        message: err instanceof Error ? err.message : 'Unable to apply',
        color: 'red',
      });
    },
  });

  const pendingCert = certificates?.find(
    (c) => c.certificateStatus === CertificateStatus.PENDING,
  );
  const latestIssued = certificates?.find(
    (c) =>
      c.certificateStatus === CertificateStatus.ISSUED ||
      c.certificateStatus === CertificateStatus.REISSUED,
  );
  const latestRejected = certificates?.find(
    (c) => c.certificateStatus === CertificateStatus.REJECTED,
  );

  const expiryDate = latestIssued ? getDownloadExpiryDate(latestIssued) : null;
  const isExpired = expiryDate ? Date.now() > expiryDate.getTime() : true;
  const canDownload = Boolean(latestIssued && !isExpired);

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

              {canDownload && latestIssued ? (
                <Stack gap="sm">
                  <Badge color="green" variant="light" w="fit-content">
                    Approved &amp; Available
                  </Badge>
                  <Text size="sm">
                    <strong>Certificate No:</strong>{' '}
                    {latestIssued.certificateNumber}
                  </Text>
                  <Text size="sm">
                    <strong>Issued:</strong>{' '}
                    {latestIssued.issueDate
                      ? new Date(latestIssued.issueDate).toLocaleDateString()
                      : '-'}
                  </Text>
                  {expiryDate && (
                    <Text size="xs" c="dimmed">
                      Download available until{' '}
                      <strong>{expiryDate.toLocaleDateString()}</strong> (6
                      months from issuance).
                    </Text>
                  )}
                  <Button
                    leftSection={<IconDownload size={16} />}
                    fullWidth
                    onClick={() =>
                      downloadPdfFile(
                        `/certificates/${latestIssued.id}/pdf`,
                        `${latestIssued.certificateNumber || 'certificate'}.pdf`,
                      )
                    }
                  >
                    Download Certificate PDF
                  </Button>
                </Stack>
              ) : pendingCert ? (
                <Stack gap="sm">
                  <Badge
                    color="yellow"
                    variant="light"
                    leftSection={<IconClockHour4 size={12} />}
                    w="fit-content"
                  >
                    Pending Admin Approval
                  </Badge>
                  <Text size="sm" c="dimmed">
                    Applied on{' '}
                    {pendingCert.appliedAt
                      ? new Date(pendingCert.appliedAt).toLocaleDateString()
                      : new Date(pendingCert.createdAt).toLocaleDateString()}
                    . You will be able to download your certificate PDF once an
                    administrator approves it.
                  </Text>
                </Stack>
              ) : (
                <Stack gap="sm">
                  {latestIssued && isExpired && (
                    <Alert color="orange" variant="light">
                      Your 6-month certificate download window expired on{' '}
                      {expiryDate?.toLocaleDateString()}. Apply again if you
                      need a new download approval.
                    </Alert>
                  )}
                  {!latestIssued && latestRejected && (
                    <Alert color="red" variant="light">
                      Previous request declined:{' '}
                      {latestRejected.rejectionReason || 'Contact parish office'}
                    </Alert>
                  )}
                  <Text size="sm" c="dimmed">
                    Apply for your official Christian Registration Certificate.
                    Once approved by an administrator, it will be available to
                    download for 6 months.
                  </Text>
                  <Button
                    leftSection={<IconSend size={16} />}
                    loading={applyMutation.isPending}
                    onClick={() => applyMutation.mutate()}
                    fullWidth
                  >
                    Apply for Certificate
                  </Button>
                </Stack>
              )}
            </Card>
          </Grid.Col>
        </Grid>

        <Card withBorder padding="lg" radius="md">
          <Group justify="space-between" align="center" wrap="wrap" gap="md">
            <Group gap="sm">
              <ThemeIcon size="lg" variant="light" color="indigo">
                <IconBuilding size={20} />
              </ThemeIcon>
              <div>
                <Title order={4}>Church Facility Reservations</Title>
                <Text size="sm" c="dimmed">
                  Browse available parish halls &amp; sanctuaries and submit a
                  booking request for admin approval.
                </Text>
              </div>
            </Group>
            <Button
              component={Link}
              href="/facilities"
              color="indigo"
              leftSection={<IconCalendarPlus size={16} />}
            >
              View &amp; Book Facilities
            </Button>
          </Group>
        </Card>

        <Card withBorder padding="lg" radius="md">
          <Group justify="space-between" align="center" wrap="wrap" gap="md">
            <Group gap="sm">
              <ThemeIcon size="lg" variant="light" color="teal">
                <IconClipboardList size={20} />
              </ThemeIcon>
              <div>
                <Title order={4}>My Group Attendance</Title>
                <Text size="sm" c="dimmed">
                  {myAttendance && myAttendance.summary.totalGroups > 0
                    ? `Across ${myAttendance.summary.totalGroups} group${myAttendance.summary.totalGroups === 1 ? '' : 's'}: ${myAttendance.summary.attendedCount} present, ${myAttendance.summary.missedCount} missed (${myAttendance.summary.attendanceRate}% rate).`
                    : 'View your personal attendance records across church groups and events.'}
                </Text>
              </div>
            </Group>
            <Button
              component={Link}
              href="/my-attendance"
              variant="light"
              color="teal"
              leftSection={<IconClipboardList size={16} />}
            >
              View My Attendance
            </Button>
          </Group>
        </Card>

        {myGroups.length > 0 && (
          <Card withBorder padding="lg" radius="md" className="border-indigo-200 bg-indigo-50/40">
            <Stack gap="md">
              <Group justify="space-between" align="center" wrap="wrap" gap="sm">
                <Group gap="sm">
                  <ThemeIcon size="lg" variant="filled" color="indigo">
                    <IconClipboardCheck size={20} />
                  </ThemeIcon>
                  <div>
                    <Title order={4}>My Assigned Attendance Groups</Title>
                    <Text size="sm" c="dimmed">
                      You are assigned as group representer. Load Christians,
                      create events, tick attendance, and generate reports.
                    </Text>
                  </div>
                </Group>
                <Button component={Link} href="/attendance" variant="light">
                  View All My Groups
                </Button>
              </Group>

              <Grid>
                {myGroups.map((g) => (
                  <Grid.Col key={g.id} span={{ base: 12, sm: 6, md: 4 }}>
                    <Card withBorder padding="md" radius="md" bg="white" h="100%">
                      <Stack gap="xs" h="100%">
                        <Group justify="space-between" align="flex-start">
                          <Text fw={700} size="sm" className="text-[#15294b]">
                            {g.name}
                          </Text>
                          <Badge size="xs" color="indigo" variant="light">
                            {g.memberCount} members
                          </Badge>
                        </Group>
                        <Text size="xs" c="dimmed">
                          {g.eventCount} attendance event
                          {g.eventCount === 1 ? '' : 's'}
                        </Text>
                        <Button
                          component={Link}
                          href={`/attendance/${g.id}`}
                          size="xs"
                          mt="auto"
                          color="indigo"
                          leftSection={<IconClipboardCheck size={14} />}
                        >
                          Manage &amp; Take Attendance
                        </Button>
                      </Stack>
                    </Card>
                  </Grid.Col>
                ))}
              </Grid>
            </Stack>
          </Card>
        )}
      </Stack>
    </AppShellLayout>
  );
}
