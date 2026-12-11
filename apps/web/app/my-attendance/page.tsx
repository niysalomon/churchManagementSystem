'use client';

import {
  Badge,
  Card,
  Grid,
  Group,
  Progress,
  Select,
  SimpleGrid,
  Stack,
  Table,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import {
  IconCalendarEvent,
  IconCheck,
  IconClipboardList,
  IconUsersGroup,
  IconX,
} from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import React, { useMemo, useState } from 'react';
import { AppShellLayout } from '@/components/AppShellLayout';
import { apiFetch } from '@/services/api';
import { MyAttendanceResponse } from '@/types';

const STATUS_BADGE: Record<
  'PRESENT' | 'ABSENT' | 'PENDING',
  { color: string; label: string }
> = {
  PRESENT: { color: 'green', label: 'Present' },
  ABSENT: { color: 'red', label: 'Absent' },
  PENDING: { color: 'gray', label: 'Not Recorded' },
};

export default function MyAttendancePage() {
  const [groupFilter, setGroupFilter] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['my-own-attendance'],
    queryFn: () => apiFetch<MyAttendanceResponse>('/attendance/my'),
  });

  const groupOptions = useMemo(
    () =>
      (data?.groups || []).map((g) => ({
        value: g.groupId,
        label: g.groupName,
      })),
    [data?.groups],
  );

  const filteredRecords = useMemo(() => {
    const rows = data?.records || [];
    return rows.filter((r) => {
      if (groupFilter && r.groupId !== groupFilter) return false;
      if (statusFilter && r.status !== statusFilter) return false;
      return true;
    });
  }, [data?.records, groupFilter, statusFilter]);

  return (
    <AppShellLayout>
      <Stack gap="lg">
        <div>
          <Title order={2}>My Attendance</Title>
          <Text size="sm" c="dimmed">
            View your personal attendance history across all church groups and
            events you belong to.
          </Text>
        </div>

        {isLoading || !data ? (
          <Text size="sm" c="dimmed">
            Loading your attendance records...
          </Text>
        ) : data.groups.length === 0 ? (
          <Card withBorder padding="xl" radius="md" ta="center">
            <Stack align="center" gap="xs">
              <IconClipboardList size={38} className="text-slate-400" />
              <Text fw={600}>No Group Attendance Records Yet</Text>
              <Text size="sm" c="dimmed" maw={460}>
                Once a group representer or administrator adds you to a church
                group (such as a worship team or homecell) and records event
                attendance, your attendance history will appear here.
              </Text>
            </Stack>
          </Card>
        ) : (
          <>
            <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="md">
              <Card withBorder padding="lg" radius="md">
                <Group justify="space-between">
                  <div>
                    <Text size="xs" tt="uppercase" fw={700} c="dimmed">
                      My Groups
                    </Text>
                    <Text size="xl" fw={800} mt={4}>
                      {data.summary.totalGroups}
                    </Text>
                  </div>
                  <ThemeIcon size={40} radius="md" variant="light" color="indigo">
                    <IconUsersGroup size={22} />
                  </ThemeIcon>
                </Group>
              </Card>

              <Card withBorder padding="lg" radius="md">
                <Group justify="space-between">
                  <div>
                    <Text size="xs" tt="uppercase" fw={700} c="dimmed">
                      Events Attended
                    </Text>
                    <Text size="xl" fw={800} mt={4} c="green">
                      {data.summary.attendedCount}
                    </Text>
                  </div>
                  <ThemeIcon size={40} radius="md" variant="light" color="green">
                    <IconCheck size={22} />
                  </ThemeIcon>
                </Group>
              </Card>

              <Card withBorder padding="lg" radius="md">
                <Group justify="space-between">
                  <div>
                    <Text size="xs" tt="uppercase" fw={700} c="dimmed">
                      Events Missed
                    </Text>
                    <Text size="xl" fw={800} mt={4} c="red">
                      {data.summary.missedCount}
                    </Text>
                  </div>
                  <ThemeIcon size={40} radius="md" variant="light" color="red">
                    <IconX size={22} />
                  </ThemeIcon>
                </Group>
              </Card>

              <Card withBorder padding="lg" radius="md">
                <Group justify="space-between">
                  <div>
                    <Text size="xs" tt="uppercase" fw={700} c="dimmed">
                      Attendance Rate
                    </Text>
                    <Text size="xl" fw={800} mt={4} c="indigo">
                      {data.summary.attendanceRate}%
                    </Text>
                  </div>
                  <ThemeIcon size={40} radius="md" variant="light" color="blue">
                    <IconCalendarEvent size={22} />
                  </ThemeIcon>
                </Group>
              </Card>
            </SimpleGrid>

            <Card withBorder padding="lg" radius="md">
              <Title order={4} mb="md">
                Group Breakdown
              </Title>
              <Grid>
                {data.groups.map((g) => (
                  <Grid.Col key={g.groupId} span={{ base: 12, sm: 6, md: 4 }}>
                    <Card withBorder padding="md" radius="md" bg="slate.0">
                      <Group justify="space-between" mb={6}>
                        <Text fw={700} size="sm" className="text-[#15294b]">
                          {g.groupName}
                        </Text>
                        <Badge
                          color={
                            g.attendanceRate >= 75
                              ? 'green'
                              : g.attendanceRate >= 50
                                ? 'yellow'
                                : 'red'
                          }
                          variant="light"
                        >
                          {g.attendanceRate}%
                        </Badge>
                      </Group>
                      <Progress
                        value={g.attendanceRate}
                        color={
                          g.attendanceRate >= 75
                            ? 'green'
                            : g.attendanceRate >= 50
                              ? 'yellow'
                              : 'red'
                        }
                        size="sm"
                        mb={8}
                      />
                      <Text size="xs" c="dimmed">
                        Attended {g.attendedCount} • Missed {g.missedCount} •{' '}
                        {g.totalEvents} total event
                        {g.totalEvents === 1 ? '' : 's'}
                      </Text>
                    </Card>
                  </Grid.Col>
                ))}
              </Grid>
            </Card>

            <Card withBorder padding="lg" radius="md">
              <Group justify="space-between" align="flex-end" mb="md" wrap="wrap" gap="sm">
                <Title order={4}>Attendance History</Title>
                <Group gap="sm">
                  <Select
                    placeholder="All Groups"
                    clearable
                    size="xs"
                    data={groupOptions}
                    value={groupFilter}
                    onChange={setGroupFilter}
                    w={190}
                  />
                  <Select
                    placeholder="All Statuses"
                    clearable
                    size="xs"
                    data={[
                      { value: 'PRESENT', label: 'Present' },
                      { value: 'ABSENT', label: 'Absent' },
                      { value: 'PENDING', label: 'Not Recorded' },
                    ]}
                    value={statusFilter}
                    onChange={setStatusFilter}
                    w={160}
                  />
                </Group>
              </Group>

              {filteredRecords.length === 0 ? (
                <Text size="sm" c="dimmed">
                  No attendance events match the selected filters.
                </Text>
              ) : (
                <Table.ScrollContainer minWidth={640}>
                  <Table striped highlightOnHover verticalSpacing="sm">
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>Date</Table.Th>
                        <Table.Th>Group</Table.Th>
                        <Table.Th>Event</Table.Th>
                        <Table.Th>Type</Table.Th>
                        <Table.Th>Status</Table.Th>
                        <Table.Th>Remarks</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {filteredRecords.map((rec) => {
                        const badge = STATUS_BADGE[rec.status];
                        return (
                          <Table.Tr key={rec.eventId}>
                            <Table.Td>
                              {new Date(rec.eventDate).toLocaleDateString()}
                            </Table.Td>
                            <Table.Td>
                              <Text fw={600} size="sm">
                                {rec.groupName}
                              </Text>
                            </Table.Td>
                            <Table.Td>{rec.eventTitle}</Table.Td>
                            <Table.Td>
                              <Badge size="xs" variant="light" color="indigo">
                                {rec.eventType}
                              </Badge>
                            </Table.Td>
                            <Table.Td>
                              <Badge color={badge.color} variant="light">
                                {badge.label}
                              </Badge>
                            </Table.Td>
                            <Table.Td>
                              <Text size="xs" c="dimmed">
                                {rec.remarks || '—'}
                              </Text>
                            </Table.Td>
                          </Table.Tr>
                        );
                      })}
                    </Table.Tbody>
                  </Table>
                </Table.ScrollContainer>
              )}
            </Card>
          </>
        )}
      </Stack>
    </AppShellLayout>
  );
}

