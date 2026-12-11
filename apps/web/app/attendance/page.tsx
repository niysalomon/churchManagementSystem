'use client';

import {
  Badge,
  Button,
  Card,
  Group,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import {
  IconArrowRight,
  IconCalendarEvent,
  IconClipboardCheck,
  IconUsersGroup,
} from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import React from 'react';
import { AppShellLayout } from '@/components/AppShellLayout';
import { useAuth } from '@/hooks/useAuth';
import { apiFetch } from '@/services/api';
import { AttendanceGroupSummary } from '@/types';

export default function AttendanceGroupsListPage() {
  const { isAdmin } = useAuth();

  const { data: groups = [], isLoading } = useQuery({
    queryKey: ['attendance-groups'],
    queryFn: () => apiFetch<AttendanceGroupSummary[]>('/attendance/groups'),
  });

  return (
    <AppShellLayout>
      <Stack gap="lg">
        <Group justify="space-between" align="flex-end" wrap="wrap">
          <div>
            <Title order={2}>Group Attendance</Title>
            <Text size="sm" c="dimmed">
              {isAdmin
                ? 'Select a church group to manage members, record event attendance, and generate reports.'
                : 'Select one of your assigned church groups to add members, create events (Practice, Prayers, etc.), tick attendance, and download reports.'}
            </Text>
          </div>
          {isAdmin && (
            <Button component={Link} href="/admin/attendance" variant="light">
              Manage Groups &amp; Representers
            </Button>
          )}
        </Group>

        {isLoading ? (
          <Text size="sm" c="dimmed">
            Loading your assigned groups...
          </Text>
        ) : groups.length === 0 ? (
          <Card withBorder padding="xl" radius="md" ta="center">
            <Stack align="center" gap="xs">
              <IconClipboardCheck size={38} className="text-slate-400" />
              <Text fw={600}>No Attendance Groups Assigned Yet</Text>
              <Text size="sm" c="dimmed" maw={480}>
                {isAdmin
                  ? 'Create a church group (such as Shalom Worship Team or Kanombe Cell) and assign a group representer first.'
                  : 'You have not been assigned as a representer for any church group yet. Please contact your church administrator.'}
              </Text>
              {isAdmin && (
                <Button component={Link} href="/admin/attendance" mt="xs">
                  Create Group
                </Button>
              )}
            </Stack>
          </Card>
        ) : (
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
            {groups.map((g) => (
              <Card
                key={g.id}
                withBorder
                padding="lg"
                radius="md"
                className="flex flex-col"
              >
                <Group justify="space-between" align="flex-start" mb="xs">
                  <Group gap="xs">
                    <ThemeIcon variant="light" color="indigo" size="lg" radius="md">
                      <IconUsersGroup size={20} />
                    </ThemeIcon>
                    <div>
                      <Title order={4} className="text-[#15294b]">
                        {g.name}
                      </Title>
                      {((g.representers && g.representers.length > 0) ||
                        g.representer) && (
                        <Text size="xs" c="dimmed">
                          Reps:{' '}
                          {(g.representers && g.representers.length > 0
                            ? g.representers
                            : g.representer
                              ? [g.representer]
                              : []
                          )
                            .map((r) => `${r.firstName} ${r.lastName}`)
                            .join(', ')}
                        </Text>
                      )}
                    </div>
                  </Group>
                  <Badge color={g.isActive ? 'green' : 'gray'} variant="light">
                    {g.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </Group>

                {g.description && (
                  <Text size="sm" c="dimmed" mb="md" lineClamp={2}>
                    {g.description}
                  </Text>
                )}

                <Group gap="md" mb="md" mt="auto">
                  <Badge variant="light" color="indigo">
                    {g.memberCount} members
                  </Badge>
                  <Group gap={4}>
                    <IconCalendarEvent size={14} className="text-slate-500" />
                    <Text size="xs" c="dimmed">
                      {g.eventCount} events
                    </Text>
                  </Group>
                  {g.canManageAttendance === false && (
                    <Badge variant="light" color="blue" size="xs">
                      View Only
                    </Badge>
                  )}
                </Group>

                <Button
                  component={Link}
                  href={`/attendance/${g.id}`}
                  color="indigo"
                  variant={g.canManageAttendance === false ? 'light' : 'filled'}
                  rightSection={<IconArrowRight size={16} />}
                  fullWidth
                >
                  {g.canManageAttendance === false
                    ? 'View Attendance & Reports'
                    : 'Open Group & Attendance'}
                </Button>
              </Card>
            ))}
          </SimpleGrid>
        )}
      </Stack>
    </AppShellLayout>
  );
}

