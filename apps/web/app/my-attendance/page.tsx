'use client';

import {
  Badge,
  Button,
  Card,
  Divider,
  Grid,
  Group,
  Modal,
  Progress,
  SegmentedControl,
  Select,
  SimpleGrid,
  Stack,
  Table,
  Text,
  Textarea,
  TextInput,
  ThemeIcon,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  IconCalendarEvent,
  IconCheck,
  IconClipboardList,
  IconClockPause,
  IconSend,
  IconUsersGroup,
  IconX,
} from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import React, { useMemo, useState } from 'react';
import { AppShellLayout } from '@/components/AppShellLayout';
import { apiFetch } from '@/services/api';
import {
  MyAttendanceResponse,
  PermissionRequestStatus,
  PermissionRequestType,
} from '@/types';

const STATUS_BADGE: Record<
  'PRESENT' | 'ABSENT' | 'PENDING',
  { color: string; label: string }
> = {
  PRESENT: { color: 'green', label: 'Present' },
  ABSENT: { color: 'red', label: 'Absent' },
  PENDING: { color: 'gray', label: 'Not Recorded' },
};

const PERM_STATUS_COLOR: Record<PermissionRequestStatus, string> = {
  [PermissionRequestStatus.PENDING]: 'yellow',
  [PermissionRequestStatus.APPROVED]: 'green',
  [PermissionRequestStatus.REJECTED]: 'red',
};

export default function MyAttendancePage() {
  const queryClient = useQueryClient();
  const todayStr = new Date().toISOString().slice(0, 10);

  const [groupFilter, setGroupFilter] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  const [permModalOpen, setPermModalOpen] = useState(false);
  const [permForm, setPermForm] = useState({
    groupId: '',
    eventId: '' as string | null,
    requestType: PermissionRequestType.PERMISSION,
    requestDate: todayStr,
    expectedArrivalTime: '',
    reason: '',
  });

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

  const eligibleEventsForGroup = useMemo(() => {
    if (!permForm.groupId || !data?.records) return [];
    return data.records
      .filter(
        (r) =>
          r.groupId === permForm.groupId &&
          String(r.eventDate).slice(0, 10) >= todayStr,
      )
      .map((r) => ({
        value: r.eventId,
        label: `${r.eventTitle} (${String(r.eventDate).slice(0, 10)})`,
        eventDate: String(r.eventDate).slice(0, 10),
      }));
  }, [permForm.groupId, data?.records, todayStr]);

  const openPermissionModal = (preset?: {
    groupId?: string;
    eventId?: string;
    eventDate?: string;
  }) => {
    const defaultGroupId =
      preset?.groupId || data?.groups?.[0]?.groupId || '';
    const rawDate = preset?.eventDate
      ? String(preset.eventDate).slice(0, 10)
      : todayStr;
    setPermForm({
      groupId: defaultGroupId,
      eventId: preset?.eventId || null,
      requestType: PermissionRequestType.PERMISSION,
      requestDate: rawDate >= todayStr ? rawDate : todayStr,
      expectedArrivalTime: '',
      reason: '',
    });
    setPermModalOpen(true);
  };

  const submitPermissionMutation = useMutation({
    mutationFn: () => {
      if (!permForm.groupId) {
        throw new Error('Please select a group');
      }
      if (!permForm.requestDate || permForm.requestDate < todayStr) {
        throw new Error('Please choose today or a future date (no past dates)');
      }
      if (!permForm.reason.trim()) {
        throw new Error('Please provide a reason for your request');
      }

      return apiFetch('/attendance/permissions', {
        method: 'POST',
        body: JSON.stringify({
          groupId: permForm.groupId,
          eventId: permForm.eventId || null,
          requestType: permForm.requestType,
          requestDate: permForm.requestDate,
          expectedArrivalTime:
            permForm.requestType === PermissionRequestType.DELAY
              ? permForm.expectedArrivalTime.trim() || null
              : null,
          reason: permForm.reason.trim(),
        }),
      });
    },
    onSuccess: () => {
      notifications.show({
        title: 'Request Submitted',
        message:
          'Your permission/delay request has been sent to your group representer.',
        color: 'green',
      });
      queryClient.invalidateQueries({ queryKey: ['my-own-attendance'] });
      setPermModalOpen(false);
    },
    onError: (err) => {
      notifications.show({
        title: 'Request Failed',
        message:
          err instanceof Error ? err.message : 'Unable to submit request',
        color: 'red',
      });
    },
  });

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
        <Group justify="space-between" align="flex-end" wrap="wrap" gap="sm">
          <div>
            <Title order={2}>My Attendance</Title>
            <Text size="sm" c="dimmed">
              View your attendance history across your church groups and request
              permission or notify a delay for upcoming events.
            </Text>
          </div>
          {data && data.groups.length > 0 && (
            <Button
              color="indigo"
              leftSection={<IconClockPause size={16} />}
              onClick={() => openPermissionModal()}
            >
              Request Permission / Delay
            </Button>
          )}
        </Group>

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
                Once a group representer adds you to a church group (such as a
                worship team or homecell) and records event attendance, your
                attendance history will appear here.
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
                <Table.ScrollContainer minWidth={700}>
                  <Table striped highlightOnHover verticalSpacing="sm">
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>Date</Table.Th>
                        <Table.Th>Group</Table.Th>
                        <Table.Th>Event</Table.Th>
                        <Table.Th>Type</Table.Th>
                        <Table.Th>Status</Table.Th>
                        <Table.Th>Remarks</Table.Th>
                        <Table.Th ta="right">Request</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {filteredRecords.map((rec) => {
                        const badge = STATUS_BADGE[rec.status];
                        const evDateStr = String(rec.eventDate).slice(0, 10);
                        const canRequest = evDateStr >= todayStr;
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
                                {(rec.applicationCount ?? 0) > 1
                                  ? ` (${rec.presentCount ?? 0}/${rec.applicationCount})`
                                  : ''}
                              </Badge>
                            </Table.Td>
                            <Table.Td>
                              <Text size="xs" c="dimmed">
                                {rec.remarks || '—'}
                              </Text>
                            </Table.Td>
                            <Table.Td ta="right">
                              {canRequest ? (
                                <Button
                                  size="xs"
                                  variant="subtle"
                                  color="indigo"
                                  leftSection={<IconClockPause size={13} />}
                                  onClick={() =>
                                    openPermissionModal({
                                      groupId: rec.groupId,
                                      eventId: rec.eventId,
                                      eventDate: evDateStr,
                                    })
                                  }
                                >
                                  Permission / Delay
                                </Button>
                              ) : (
                                <Text size="xs" c="dimmed">
                                  —
                                </Text>
                              )}
                            </Table.Td>
                          </Table.Tr>
                        );
                      })}
                    </Table.Tbody>
                  </Table>
                </Table.ScrollContainer>
              )}
            </Card>

            <Card withBorder padding="lg" radius="md">
              <Group justify="space-between" mb="md" wrap="wrap">
                <div>
                  <Title order={4}>My Permission &amp; Delay Requests</Title>
                  <Text size="xs" c="dimmed">
                    Track approval status from your group representer.
                  </Text>
                </div>
                <Button
                  size="xs"
                  variant="light"
                  leftSection={<IconClockPause size={14} />}
                  onClick={() => openPermissionModal()}
                >
                  New Request
                </Button>
              </Group>

              {!data.permissionRequests ||
              data.permissionRequests.length === 0 ? (
                <Text size="sm" c="dimmed">
                  You have not submitted any permission or delay requests yet.
                </Text>
              ) : (
                <Table.ScrollContainer minWidth={680}>
                  <Table striped highlightOnHover verticalSpacing="sm">
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>Date</Table.Th>
                        <Table.Th>Group</Table.Th>
                        <Table.Th>Type</Table.Th>
                        <Table.Th>Event &amp; Reason</Table.Th>
                        <Table.Th>Status</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {data.permissionRequests.map((req) => (
                        <Table.Tr key={req.id}>
                          <Table.Td>
                            <Text size="sm" fw={500}>
                              {new Date(req.requestDate).toLocaleDateString()}
                            </Text>
                            {req.expectedArrivalTime && (
                              <Text size="xs" c="dimmed">
                                Arrival: {req.expectedArrivalTime}
                              </Text>
                            )}
                          </Table.Td>
                          <Table.Td>{req.groupName}</Table.Td>
                          <Table.Td>
                            <Badge
                              size="xs"
                              color={
                                req.requestType ===
                                PermissionRequestType.PERMISSION
                                  ? 'orange'
                                  : 'blue'
                              }
                              variant="light"
                            >
                              {req.requestType ===
                              PermissionRequestType.PERMISSION
                                ? 'Permission (Absence)'
                                : 'Delay (Late)'}
                            </Badge>
                          </Table.Td>
                          <Table.Td>
                            {req.eventTitle && (
                              <Text size="xs" fw={600} c="indigo">
                                {req.eventTitle}
                              </Text>
                            )}
                            <Text size="sm">{req.reason}</Text>
                            {req.reviewNotes && (
                              <Text size="xs" c="dimmed">
                                Note: {req.reviewNotes}
                              </Text>
                            )}
                          </Table.Td>
                          <Table.Td>
                            <Badge
                              color={PERM_STATUS_COLOR[req.status]}
                              variant="light"
                            >
                              {req.status}
                            </Badge>
                          </Table.Td>
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                </Table.ScrollContainer>
              )}
            </Card>
          </>
        )}

        <Modal
          opened={permModalOpen}
          onClose={() => setPermModalOpen(false)}
          title="Request Permission or Notify Delay"
          size="md"
        >
          <Stack gap="md">
            <Select
              label="Group"
              placeholder="Choose group"
              required
              data={groupOptions}
              value={permForm.groupId || null}
              onChange={(val) =>
                setPermForm({
                  ...permForm,
                  groupId: val || '',
                  eventId: null,
                })
              }
            />

            <div>
              <Text size="sm" fw={500} mb={6}>
                Request Type
              </Text>
              <SegmentedControl
                fullWidth
                value={permForm.requestType}
                onChange={(val) =>
                  setPermForm({
                    ...permForm,
                    requestType: val as PermissionRequestType,
                  })
                }
                data={[
                  {
                    label: 'Permission (Absence)',
                    value: PermissionRequestType.PERMISSION,
                  },
                  {
                    label: 'Delay (Arriving Late)',
                    value: PermissionRequestType.DELAY,
                  },
                ]}
              />
            </div>

            <Grid>
              <Grid.Col
                span={
                  permForm.requestType === PermissionRequestType.DELAY ? 6 : 12
                }
              >
                <TextInput
                  label="Date"
                  description="Today or future date only"
                  type="date"
                  min={todayStr}
                  required
                  value={permForm.requestDate}
                  onChange={(e) => {
                    const val = e.currentTarget.value;
                    setPermForm({
                      ...permForm,
                      requestDate: val,
                    });
                  }}
                />
              </Grid.Col>
              {permForm.requestType === PermissionRequestType.DELAY && (
                <Grid.Col span={6}>
                  <TextInput
                    label="Expected Arrival Time"
                    description="Optional"
                    type="time"
                    value={permForm.expectedArrivalTime}
                    onChange={(e) =>
                      setPermForm({
                        ...permForm,
                        expectedArrivalTime: e.currentTarget.value,
                      })
                    }
                  />
                </Grid.Col>
              )}
            </Grid>

            {eligibleEventsForGroup.length > 0 && (
              <Select
                label="Event (Optional)"
                placeholder="Select specific upcoming event"
                clearable
                data={eligibleEventsForGroup.map((e) => ({
                  value: e.value,
                  label: e.label,
                }))}
                value={permForm.eventId}
                onChange={(val) => {
                  const matched = eligibleEventsForGroup.find(
                    (e) => e.value === val,
                  );
                  setPermForm({
                    ...permForm,
                    eventId: val,
                    requestDate: matched ? matched.eventDate : permForm.requestDate,
                  });
                }}
              />
            )}

            <Textarea
              label="Reason"
              placeholder="Explain why you are requesting permission or will be delayed..."
              required
              minRows={3}
              value={permForm.reason}
              onChange={(e) =>
                setPermForm({ ...permForm, reason: e.currentTarget.value })
              }
            />

            <Divider />

            <Group justify="flex-end">
              <Button variant="subtle" onClick={() => setPermModalOpen(false)}>
                Cancel
              </Button>
              <Button
                color="indigo"
                leftSection={<IconSend size={16} />}
                loading={submitPermissionMutation.isPending}
                onClick={() => submitPermissionMutation.mutate()}
              >
                Submit Request
              </Button>
            </Group>
          </Stack>
        </Modal>
      </Stack>
    </AppShellLayout>
  );
}
