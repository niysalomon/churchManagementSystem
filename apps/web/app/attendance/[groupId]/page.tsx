'use client';

import {
  ActionIcon,
  Alert,
  Autocomplete,
  Badge,
  Button,
  Card,
  Checkbox,
  Divider,
  Grid,
  Group,
  Modal,
  Progress,
  Stack,
  Table,
  Tabs,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  IconArrowLeft,
  IconCalendarEvent,
  IconChartBar,
  IconCheck,
  IconClipboardCheck,
  IconClockPause,
  IconDownload,
  IconInfoCircle,
  IconPlus,
  IconPrinter,
  IconSearch,
  IconTrash,
  IconUserPlus,
  IconUsersGroup,
  IconX,
} from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import React, { useEffect, useMemo, useState } from 'react';
import { AppShellLayout } from '@/components/AppShellLayout';
import { apiFetch, downloadPdfFile } from '@/services/api';
import {
  AttendanceEventRosterResponse,
  AttendanceGroupDetails,
  AttendanceGroupReport,
  AttendancePermissionRequestItem,
  ChristianDirectoryItem,
  PermissionRequestStatus,
  PermissionRequestType,
} from '@/types';

const EVENT_TYPE_SUGGESTIONS = [
  'Practice',
  'Prayers',
  'Rehearsal',
  'Fellowship',
  'Bible Study',
  'Cell Meeting',
  'Sunday Service',
  'Outreach',
];

function toLocalDateKey(value: string | Date): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function GroupAttendanceWorkspacePage() {
  const { groupId } = useParams<{ groupId: string }>();
  const queryClient = useQueryClient();

  const todayKey = toLocalDateKey(new Date());
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [selectedAttendanceDate, setSelectedAttendanceDate] =
    useState<string>(todayKey);
  const isPastAttendanceDate =
    Boolean(selectedAttendanceDate) && selectedAttendanceDate < todayKey;
  const [addMembersOpen, setAddMembersOpen] = useState(false);
  const [createEventOpen, setCreateEventOpen] = useState(false);

  const [memberSearch, setMemberSearch] = useState('');
  const [selectedChristianIds, setSelectedChristianIds] = useState<string[]>(
    [],
  );

  const [newEventForm, setNewEventForm] = useState({
    title: '',
    eventType: 'Practice',
    eventDate: new Date().toISOString().slice(0, 10),
    notes: '',
  });

  const [localRoster, setLocalRoster] = useState<
    Array<{
      christianId: string;
      christian: ChristianDirectoryItem;
      isPresent: boolean;
      remarks: string;
    }>
  >([]);

  const now = new Date();
  const currentMonthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
  const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const currentMonthEnd = toLocalDateKey(lastDayOfMonth);

  const [fromDate, setFromDate] = useState(currentMonthStart);
  const [toDate, setToDate] = useState(currentMonthEnd);
  const [reviewTarget, setReviewTarget] =
    useState<AttendancePermissionRequestItem | null>(null);
  const [reviewAction, setReviewAction] = useState<PermissionRequestStatus>(
    PermissionRequestStatus.APPROVED,
  );
  const [reviewNotes, setReviewNotes] = useState('');

  const { data: details, isLoading: loadingDetails } = useQuery({
    queryKey: ['attendance-group-details', groupId],
    queryFn: () =>
      apiFetch<AttendanceGroupDetails>(`/attendance/groups/${groupId}`),
    enabled: Boolean(groupId),
  });

  const allEvents = useMemo(() => details?.events || [], [details?.events]);

  useEffect(() => {
    if (!details) return;
    if (
      allEvents.length > 0 &&
      (!selectedEventId || !allEvents.some((ev) => ev.id === selectedEventId))
    ) {
      setSelectedEventId(allEvents[0].id);
    } else if (allEvents.length === 0) {
      setSelectedEventId(null);
    }
  }, [details, allEvents, selectedEventId]);

  const { data: eventRoster, isLoading: loadingRoster } = useQuery({
    queryKey: [
      'attendance-event-roster',
      selectedEventId,
      selectedAttendanceDate,
    ],
    queryFn: () =>
      apiFetch<AttendanceEventRosterResponse>(
        `/attendance/events/${selectedEventId}?date=${encodeURIComponent(selectedAttendanceDate)}`,
      ),
    enabled: Boolean(selectedEventId),
  });

  useEffect(() => {
    if (eventRoster) {
      setLocalRoster(
        eventRoster.roster.map((entry) => ({
          christianId: entry.christianId,
          christian: entry.christian,
          isPresent: entry.isPresent,
          remarks: entry.remarks || '',
        })),
      );
    } else {
      setLocalRoster([]);
    }
  }, [eventRoster]);

  const { data: directory = [], isLoading: loadingDirectory } = useQuery({
    queryKey: ['attendance-christians-directory', memberSearch],
    queryFn: () =>
      apiFetch<ChristianDirectoryItem[]>(
        `/attendance/christians/directory?search=${encodeURIComponent(memberSearch)}`,
      ),
    enabled: addMembersOpen,
  });

  const reportQueryString = useMemo(() => {
    const params = new URLSearchParams();
    if (fromDate) params.set('fromDate', fromDate);
    if (toDate) params.set('toDate', toDate);
    const qs = params.toString();
    return qs ? `?${qs}` : '';
  }, [fromDate, toDate]);

  const { data: groupReport, isLoading: loadingReport } = useQuery({
    queryKey: ['attendance-group-report', groupId, fromDate, toDate],
    queryFn: () =>
      apiFetch<AttendanceGroupReport>(
        `/attendance/groups/${groupId}/report${reportQueryString}`,
      ),
    enabled: Boolean(groupId),
  });

  const existingMemberIdSet = useMemo(
    () => new Set((details?.members || []).map((m) => m.christianId)),
    [details?.members],
  );

  const addableDirectory = useMemo(
    () => directory.filter((c) => !existingMemberIdSet.has(c.id)),
    [directory, existingMemberIdSet],
  );

  const addMembersMutation = useMutation({
    mutationFn: () =>
      apiFetch<{ addedCount: number }>(`/attendance/groups/${groupId}/members`, {
        method: 'POST',
        body: JSON.stringify({ christianIds: selectedChristianIds }),
      }),
    onSuccess: (res) => {
      notifications.show({
        title: 'Members Added',
        message: `${res.addedCount} Christian${res.addedCount === 1 ? '' : 's'} added to ${details?.group.name}.`,
        color: 'green',
      });
      queryClient.invalidateQueries({
        queryKey: ['attendance-group-details', groupId],
      });
      queryClient.invalidateQueries({
        queryKey: ['attendance-event-roster', selectedEventId],
      });
      queryClient.invalidateQueries({
        queryKey: ['attendance-group-report', groupId],
      });
      queryClient.invalidateQueries({ queryKey: ['attendance-groups'] });
      setSelectedChristianIds([]);
      setAddMembersOpen(false);
    },
    onError: (err) => {
      notifications.show({
        title: 'Failed to Add Members',
        message:
          err instanceof Error ? err.message : 'Could not add selected members',
        color: 'red',
      });
    },
  });

  const removeMemberMutation = useMutation({
    mutationFn: (christianId: string) =>
      apiFetch(`/attendance/groups/${groupId}/members/${christianId}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      notifications.show({
        title: 'Member Removed',
        message: 'Christian removed from this group.',
        color: 'orange',
      });
      queryClient.invalidateQueries({
        queryKey: ['attendance-group-details', groupId],
      });
      queryClient.invalidateQueries({
        queryKey: ['attendance-event-roster', selectedEventId],
      });
      queryClient.invalidateQueries({
        queryKey: ['attendance-group-report', groupId],
      });
      queryClient.invalidateQueries({ queryKey: ['attendance-groups'] });
    },
  });

  const createEventMutation = useMutation({
    mutationFn: () => {
      if (!newEventForm.title.trim()) {
        throw new Error('Event title is required');
      }
      if (!newEventForm.eventDate) {
        throw new Error('Event date is required');
      }
      return apiFetch<{ id: string }>(`/attendance/groups/${groupId}/events`, {
        method: 'POST',
        body: JSON.stringify({
          title: newEventForm.title.trim(),
          eventType: newEventForm.eventType.trim() || 'Practice',
          eventDate: newEventForm.eventDate,
          notes: newEventForm.notes.trim() || null,
        }),
      });
    },
    onSuccess: (created) => {
      notifications.show({
        title: 'Event Created',
        message:
          'Attendance event created. All group Christians are loaded and ready to tick.',
        color: 'green',
      });
      queryClient.invalidateQueries({
        queryKey: ['attendance-group-details', groupId],
      });
      queryClient.invalidateQueries({
        queryKey: ['attendance-group-report', groupId],
      });
      queryClient.invalidateQueries({ queryKey: ['attendance-groups'] });
      setSelectedEventId(created.id);
      setCreateEventOpen(false);
      setNewEventForm({
        title: '',
        eventType: 'Practice',
        eventDate: new Date().toISOString().slice(0, 10),
        notes: '',
      });
    },
    onError: (err) => {
      notifications.show({
        title: 'Create Event Failed',
        message: err instanceof Error ? err.message : 'Unable to create event',
        color: 'red',
      });
    },
  });

  const deleteEventMutation = useMutation({
    mutationFn: (eventId: string) =>
      apiFetch(`/attendance/events/${eventId}`, { method: 'DELETE' }),
    onSuccess: () => {
      notifications.show({
        title: 'Event Removed',
        message: 'Attendance event deleted.',
        color: 'orange',
      });
      queryClient.invalidateQueries({
        queryKey: ['attendance-group-details', groupId],
      });
      queryClient.invalidateQueries({
        queryKey: ['attendance-group-report', groupId],
      });
      queryClient.invalidateQueries({ queryKey: ['attendance-groups'] });
    },
  });

  const saveAttendanceMutation = useMutation({
    mutationFn: () => {
      if (!selectedEventId) {
        throw new Error('No event selected');
      }
      return apiFetch(`/attendance/events/${selectedEventId}/records`, {
        method: 'PUT',
        body: JSON.stringify({
          attendanceDate: selectedAttendanceDate,
          records: localRoster.map((entry) => ({
            christianId: entry.christianId,
            isPresent: entry.isPresent,
            remarks: entry.remarks.trim() || null,
          })),
        }),
      });
    },
    onSuccess: () => {
      notifications.show({
        title: `Attendance Saved (${selectedAttendanceDate})`,
        message:
          'Attendance has been recorded for this date and cumulated on this event.',
        color: 'green',
      });
      queryClient.invalidateQueries({
        queryKey: [
          'attendance-event-roster',
          selectedEventId,
          selectedAttendanceDate,
        ],
      });
      queryClient.invalidateQueries({
        queryKey: ['attendance-group-details', groupId],
      });
      queryClient.invalidateQueries({
        queryKey: ['attendance-group-report', groupId],
      });
      queryClient.invalidateQueries({
        queryKey: ['my-own-attendance'],
      });
    },
    onError: (err) => {
      notifications.show({
        title: 'Save Failed',
        message:
          err instanceof Error ? err.message : 'Unable to save attendance',
        color: 'red',
      });
    },
  });

  const reviewPermissionMutation = useMutation({
    mutationFn: ({
      requestId,
      status,
      notes,
    }: {
      requestId: string;
      status: PermissionRequestStatus;
      notes: string;
    }) =>
      apiFetch(`/attendance/permissions/${requestId}/review`, {
        method: 'PATCH',
        body: JSON.stringify({
          status,
          reviewNotes: notes.trim() || null,
        }),
      }),
    onSuccess: () => {
      notifications.show({
        title: 'Request Reviewed',
        message: 'Permission/delay request status updated.',
        color: 'green',
      });
      queryClient.invalidateQueries({
        queryKey: ['attendance-group-details', groupId],
      });
      queryClient.invalidateQueries({
        queryKey: ['attendance-event-roster', selectedEventId],
      });
      queryClient.invalidateQueries({
        queryKey: ['my-own-attendance'],
      });
      setReviewTarget(null);
      setReviewNotes('');
    },
    onError: (err) => {
      notifications.show({
        title: 'Review Failed',
        message:
          err instanceof Error ? err.message : 'Unable to review request',
        color: 'red',
      });
    },
  });

  const canManage = Boolean(details?.canManageAttendance);
  const todayPermissionRequests = useMemo(
    () =>
      (details?.permissionRequests || []).filter(
        (p) => String(p.requestDate).slice(0, 10) === todayKey,
      ),
    [details?.permissionRequests, todayKey],
  );
  const pendingPermissionCount = todayPermissionRequests.filter(
    (p) => p.status === PermissionRequestStatus.PENDING,
  ).length;

  const presentCount = localRoster.filter((r) => r.isPresent).length;
  const totalCount = localRoster.length;
  const absentCount = totalCount - presentCount;
  const liveRate =
    totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;

  return (
    <AppShellLayout>
      <Stack gap="lg">
        <Group justify="space-between" align="flex-end" wrap="wrap" className="no-print">
          <div>
            <Button
              component={Link}
              href="/attendance"
              variant="subtle"
              size="xs"
              leftSection={<IconArrowLeft size={14} />}
              mb={6}
              px={0}
            >
              Back to Groups
            </Button>
            <Title order={2}>
              {details?.group.name || 'Group Attendance Workspace'}
            </Title>
            <Text size="sm" c="dimmed">
              {details?.group.representers &&
                details.group.representers.length > 0
                ? `Representers: ${details.group.representers
                  .map((r) => `${r.firstName} ${r.lastName}`)
                  .join(', ')}`
                : details?.group.representer
                  ? `Representer: ${details.group.representer.firstName} ${details.group.representer.lastName} (${details.group.representer.phoneNumber})`
                  : 'Manage members, create events, record attendance, and generate reports.'}
            </Text>
          </div>

          {canManage && (
            <Group>
              <Button
                variant="light"
                color="teal"
                leftSection={<IconUserPlus size={16} />}
                onClick={() => {
                  setSelectedChristianIds([]);
                  setMemberSearch('');
                  setAddMembersOpen(true);
                }}
              >
                Add Christians
              </Button>
              <Button
                color="indigo"
                leftSection={<IconPlus size={16} />}
                onClick={() => setCreateEventOpen(true)}
              >
                Create Event
              </Button>
            </Group>
          )}
        </Group>

        <Tabs defaultValue="attendance">
          <Tabs.List mb="md" className="no-print">
            <Tabs.Tab
              value="attendance"
              leftSection={<IconClipboardCheck size={16} />}
            >
              Events ({allEvents.length})
            </Tabs.Tab>
            <Tabs.Tab value="members" leftSection={<IconUsersGroup size={16} />}>
              Members ({details?.members.length ?? 0})
            </Tabs.Tab>
            <Tabs.Tab
              value="permissions"
              leftSection={<IconClockPause size={16} />}
              rightSection={
                pendingPermissionCount > 0 ? (
                  <Badge size="xs" color="yellow" variant="filled" circle>
                    {pendingPermissionCount}
                  </Badge>
                ) : null
              }
            >
              Permission ({todayPermissionRequests.length})
            </Tabs.Tab>
            <Tabs.Tab value="reports" leftSection={<IconChartBar size={16} />}>
              Reports
            </Tabs.Tab>
          </Tabs.List>

          {/* TAB 1: GROUP EVENTS & PER-DATE ATTENDANCE */}
          <Tabs.Panel value="attendance">
            {loadingDetails ? (
              <Text size="sm" c="dimmed">
                Loading events...
              </Text>
            ) : allEvents.length === 0 ? (
              <Card withBorder padding="xl" radius="md" ta="center">
                <Stack align="center" gap="sm">
                  <IconCalendarEvent size={36} className="text-slate-400" />
                  <Text fw={600}>No Attendance Events Created Yet</Text>
                  <Text size="sm" c="dimmed" maw={480}>
                    {canManage
                      ? 'Create a group event once (e.g. Practice, Prayers, or Cell Meeting). Click the event to load all group members and record attendance by date.'
                      : 'The assigned group representer has not created any attendance events yet.'}
                  </Text>
                  {canManage && (
                    <Button
                      leftSection={<IconPlus size={16} />}
                      onClick={() => setCreateEventOpen(true)}
                    >
                      Create First Event
                    </Button>
                  )}
                </Stack>
              </Card>
            ) : (
              <Grid gutter="lg">
                {/* Left Column: Events List */}
                <Grid.Col span={{ base: 12, md: 4 }} className="no-print">
                  <Card withBorder padding="md" radius="md">
                    <Group justify="space-between" mb="sm">
                      <Text fw={700} size="sm" className="text-[#15294b]">
                        Group Events
                      </Text>
                      {canManage && (
                        <Button
                          size="xs"
                          variant="light"
                          leftSection={<IconPlus size={14} />}
                          onClick={() => setCreateEventOpen(true)}
                        >
                          New
                        </Button>
                      )}
                    </Group>
                    <Stack gap="xs">
                      {allEvents.map((ev) => {
                        const isSelected = ev.id === selectedEventId;
                        const daysRecorded = ev.applicationCount ?? 0;
                        return (
                          <div
                            key={ev.id}
                            onClick={() => setSelectedEventId(ev.id)}
                            className={`cursor-pointer rounded-lg border p-3 transition ${isSelected
                              ? 'border-indigo-500 bg-indigo-50/70'
                              : 'border-slate-200 bg-white hover:border-slate-300'
                              }`}
                          >
                            <Group justify="space-between" align="flex-start" wrap="nowrap">
                              <div className="min-w-0 flex-1">
                                <Group gap={6} mb={4} wrap="wrap">
                                  <Badge size="xs" color="indigo" variant="light">
                                    {ev.eventType}
                                  </Badge>
                                  <Badge size="xs" color="teal" variant="light">
                                    {daysRecorded} day{daysRecorded === 1 ? '' : 's'}
                                  </Badge>
                                  <Text size="xs" c="dimmed">
                                    {new Date(ev.eventDate).toLocaleDateString()}
                                  </Text>
                                </Group>
                                <Text fw={600} size="sm" className="truncate text-[#15294b]">
                                  {ev.title}
                                </Text>
                                <Text size="xs" c="dimmed" mt={2}>
                                  {ev.presentCount}/{ev.totalMembers} members •{' '}
                                  {ev.totalPresentMarks ?? ev.presentCount} total marks
                                </Text>
                              </div>
                              {canManage && (
                                <ActionIcon
                                  variant="subtle"
                                  color="red"
                                  size="sm"
                                  title="Delete Event"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    deleteEventMutation.mutate(ev.id);
                                  }}
                                >
                                  <IconTrash size={14} />
                                </ActionIcon>
                              )}
                            </Group>
                          </div>
                        );
                      })}
                    </Stack>
                  </Card>
                </Grid.Col>

                {/* Right Column: Ticking Checklist */}
                <Grid.Col span={{ base: 12, md: 8 }}>
                  <Card withBorder padding="lg" radius="md">
                    {loadingRoster || !eventRoster ? (
                      <Text size="sm" c="dimmed">
                        Loading group roster...
                      </Text>
                    ) : (
                      <Stack gap="md">
                        <Group justify="space-between" align="flex-start" wrap="wrap" gap="sm">
                          <div>
                            <Group gap="xs" mb={4}>
                              <Badge color="indigo" variant="light">
                                {eventRoster.event.eventType}
                              </Badge>
                              <Text size="xs" c="dimmed">
                                {new Date(
                                  eventRoster.event.eventDate,
                                ).toLocaleDateString()}
                              </Text>
                            </Group>
                            <Title order={4} className="text-[#15294b]">
                              {eventRoster.event.title}
                            </Title>
                            {eventRoster.event.notes && (
                              <Text size="xs" c="dimmed" mt={2}>
                                {eventRoster.event.notes}
                              </Text>
                            )}
                          </div>

                          <Group gap="xs" className="no-print">
                            <Button
                              size="xs"
                              variant="outline"
                              leftSection={<IconDownload size={14} />}
                              onClick={() =>
                                downloadPdfFile(
                                  `/attendance/events/${eventRoster.event.id}/report/pdf?date=${encodeURIComponent(selectedAttendanceDate)}`,
                                  `attendance-${selectedAttendanceDate}.pdf`,
                                )
                              }
                            >
                              Event PDF
                            </Button>
                            <Button
                              size="xs"
                              variant="default"
                              leftSection={<IconPrinter size={14} />}
                              onClick={() => window.print()}
                            >
                              Print
                            </Button>
                          </Group>
                        </Group>

                        {/* Filter by Date inside the clicked event */}
                        <Card withBorder padding="sm" radius="md" bg="slate.0" className="no-print">
                          <Group justify="space-between" align="flex-end" wrap="wrap" gap="sm">
                            <Group align="flex-end" gap="xs" wrap="wrap">
                              <TextInput
                                type="date"
                                size="xs"
                                label="Filter / Take Attendance by Date"
                                value={selectedAttendanceDate}
                                onChange={(e) => {
                                  if (e.currentTarget.value) {
                                    setSelectedAttendanceDate(
                                      e.currentTarget.value,
                                    );
                                  }
                                }}
                              />
                              {selectedAttendanceDate !== todayKey && (
                                <Button
                                  size="xs"
                                  variant="light"
                                  onClick={() =>
                                    setSelectedAttendanceDate(todayKey)
                                  }
                                >
                                  Today ({todayKey})
                                </Button>
                              )}
                            </Group>
                            <Badge
                              color={
                                eventRoster.summary.hasSavedForDate
                                  ? 'teal'
                                  : 'blue'
                              }
                              variant="light"
                            >
                              {eventRoster.summary.hasSavedForDate
                                ? `Recorded for ${selectedAttendanceDate}`
                                : `Unticked — Ready for ${selectedAttendanceDate}`}
                            </Badge>
                          </Group>
                          {eventRoster.summary.recordedDates &&
                            eventRoster.summary.recordedDates.length > 0 && (
                              <Group gap={6} mt="xs" wrap="wrap">
                                <Text size="xs" c="dimmed">
                                  Recorded dates:
                                </Text>
                                {eventRoster.summary.recordedDates.map((d) => (
                                  <Badge
                                    key={d}
                                    size="xs"
                                    className="cursor-pointer"
                                    variant={
                                      d === selectedAttendanceDate
                                        ? 'filled'
                                        : 'outline'
                                    }
                                    color="indigo"
                                    onClick={() => setSelectedAttendanceDate(d)}
                                  >
                                    {d}
                                  </Badge>
                                ))}
                              </Group>
                            )}
                        </Card>

                        <Group justify="space-between" align="center" wrap="wrap" gap="xs">
                          <Group gap="xs">
                            <Badge color="green" variant="light">
                              Present ({selectedAttendanceDate}): {presentCount}/{totalCount} ({liveRate}%)
                            </Badge>
                            <Badge color="red" variant="light">
                              Absent: {absentCount}
                            </Badge>
                            <Badge color="teal" variant="light">
                              Days Recorded: {eventRoster.summary.applicationCount ?? 0}
                            </Badge>
                            <Badge color="indigo" variant="light">
                              Cumulated Marks: {eventRoster.summary.totalPresentMarks ?? 0}
                            </Badge>
                          </Group>

                          {canManage && (
                            <Group gap="xs" className="no-print">
                              <Button
                                size="xs"
                                variant="subtle"
                                color="green"
                                leftSection={<IconCheck size={14} />}
                                onClick={() =>
                                  setLocalRoster((prev) =>
                                    prev.map((r) => ({ ...r, isPresent: true })),
                                  )
                                }
                              >
                                Tick All Present
                              </Button>
                              <Button
                                size="xs"
                                variant="subtle"
                                color="gray"
                                leftSection={<IconX size={14} />}
                                onClick={() =>
                                  setLocalRoster((prev) =>
                                    prev.map((r) => ({ ...r, isPresent: false })),
                                  )
                                }
                              >
                                Clear All
                              </Button>
                            </Group>
                          )}
                        </Group>

                        {localRoster.length === 0 ? (
                          <Card withBorder bg="slate.0" padding="lg" ta="center">
                            <Text size="sm" c="dimmed" mb="xs">
                              This group has no Christians added yet.{' '}
                              {canManage
                                ? 'Load Christians from the church directory first to take attendance.'
                                : 'Only a group representer can add Christians to this group.'}
                            </Text>
                            {canManage && (
                              <Button
                                size="xs"
                                variant="light"
                                leftSection={<IconUserPlus size={14} />}
                                onClick={() => setAddMembersOpen(true)}
                              >
                                Add Christians to Group
                              </Button>
                            )}
                          </Card>
                        ) : (
                          <>
                            <Table.ScrollContainer minWidth={560}>
                              <Table striped highlightOnHover verticalSpacing="xs">
                                <Table.Thead>
                                  <Table.Tr>
                                    <Table.Th w={canManage ? 60 : 100}>
                                      {canManage ? 'Tick' : 'Status'}
                                    </Table.Th>
                                    <Table.Th>Christian</Table.Th>
                                    <Table.Th>Cumulated</Table.Th>
                                    <Table.Th>Phone</Table.Th>
                                    <Table.Th>Remarks</Table.Th>
                                  </Table.Tr>
                                </Table.Thead>
                                <Table.Tbody>
                                  {localRoster.map((entry, idx) => {
                                    const origEntry = eventRoster.roster.find(
                                      (r) => r.christianId === entry.christianId,
                                    );
                                    const perm = origEntry?.permissionRequest;
                                    return (
                                      <Table.Tr key={entry.christianId}>
                                        <Table.Td>
                                          {canManage ? (
                                            <Checkbox
                                              size="md"
                                              checked={entry.isPresent}
                                              aria-label={`Mark ${entry.christian.firstName} ${entry.christian.lastName} present`}
                                              onChange={(e) => {
                                                const checked =
                                                  e.currentTarget.checked;
                                                setLocalRoster((prev) =>
                                                  prev.map((item, i) =>
                                                    i === idx
                                                      ? {
                                                        ...item,
                                                        isPresent: checked,
                                                      }
                                                      : item,
                                                  ),
                                                );
                                              }}
                                            />
                                          ) : (
                                            <Badge
                                              color={
                                                entry.isPresent ? 'green' : 'red'
                                              }
                                              variant="light"
                                            >
                                              {entry.isPresent
                                                ? 'Present'
                                                : 'Absent'}
                                            </Badge>
                                          )}
                                        </Table.Td>
                                        <Table.Td>
                                          <Text fw={600} size="sm">
                                            {entry.christian.firstName}{' '}
                                            {entry.christian.lastName}
                                          </Text>
                                          <Text size="xs" c="dimmed">
                                            {entry.christian.registrationNumber}
                                            {entry.christian.homecellName
                                              ? ` • ${entry.christian.homecellName}`
                                              : ''}
                                          </Text>
                                          {perm && (
                                            <Badge
                                              mt={4}
                                              size="xs"
                                              color={
                                                perm.status ===
                                                  PermissionRequestStatus.APPROVED
                                                  ? 'teal'
                                                  : perm.status ===
                                                    PermissionRequestStatus.REJECTED
                                                    ? 'red'
                                                    : 'yellow'
                                              }
                                              variant="light"
                                            >
                                              {perm.requestType ===
                                                PermissionRequestType.PERMISSION
                                                ? 'Permission'
                                                : `Delay${perm.expectedArrivalTime ? ` (${perm.expectedArrivalTime})` : ''}`}{' '}
                                              • {perm.status}
                                            </Badge>
                                          )}
                                        </Table.Td>
                                        <Table.Td>
                                          <Badge
                                            size="sm"
                                            variant="light"
                                            color={
                                              (origEntry?.presentCount ?? 0) > 0
                                                ? 'teal'
                                                : 'gray'
                                            }
                                          >
                                            {origEntry?.presentCount ?? 0} /{' '}
                                            {eventRoster.summary.applicationCount ?? 0}
                                          </Badge>
                                        </Table.Td>
                                        <Table.Td>
                                          <Text size="sm">
                                            {entry.christian.phoneNumber}
                                          </Text>
                                        </Table.Td>
                                        <Table.Td>
                                          {canManage ? (
                                            <TextInput
                                              size="xs"
                                              placeholder="Optional note (e.g. Late, Excused)"
                                              value={entry.remarks}
                                              onChange={(e) => {
                                                const val =
                                                  e.currentTarget.value;
                                                setLocalRoster((prev) =>
                                                  prev.map((item, i) =>
                                                    i === idx
                                                      ? { ...item, remarks: val }
                                                      : item,
                                                  ),
                                                );
                                              }}
                                            />
                                          ) : (
                                            <Text size="xs" c="dimmed">
                                              {entry.remarks || '—'}
                                            </Text>
                                          )}
                                        </Table.Td>
                                      </Table.Tr>
                                    );
                                  })}
                                </Table.Tbody>
                              </Table>
                            </Table.ScrollContainer>

                            {canManage && (
                              <>
                                <Divider className="no-print" />
                                <Group justify="flex-end" className="no-print">
                                  <Button
                                    color="indigo"
                                    leftSection={<IconCheck size={16} />}
                                    disabled={isPastAttendanceDate}
                                    loading={saveAttendanceMutation.isPending}
                                    onClick={() =>
                                      saveAttendanceMutation.mutate()
                                    }
                                  >
                                    Save Attendance ({selectedAttendanceDate})
                                  </Button>
                                </Group>
                              </>
                            )}
                          </>
                        )}
                      </Stack>
                    )}
                  </Card>
                </Grid.Col>
              </Grid>
            )}
          </Tabs.Panel>

          {/* TAB 2: GROUP MEMBERS */}
          <Tabs.Panel value="members">
            <Card withBorder padding="lg" radius="md">
              <Group justify="space-between" mb="md" wrap="wrap">
                <div>
                  <Title order={4}>Christians in {details?.group.name}</Title>
                  <Text size="xs" c="dimmed">
                    Members loaded from the church Christians directory. These
                    members appear automatically whenever taking event
                    attendance.
                  </Text>
                </div>
                {canManage && (
                  <Button
                    leftSection={<IconUserPlus size={16} />}
                    onClick={() => {
                      setSelectedChristianIds([]);
                      setMemberSearch('');
                      setAddMembersOpen(true);
                    }}
                  >
                    Load &amp; Add Christians
                  </Button>
                )}
              </Group>

              {!details || details.members.length === 0 ? (
                <Stack align="center" py="xl" gap="sm">
                  <IconUsersGroup size={34} className="text-slate-400" />
                  <Text size="sm" c="dimmed">
                    No Christians added to this group yet.
                  </Text>
                </Stack>
              ) : (
                <Table.ScrollContainer minWidth={640}>
                  <Table striped highlightOnHover verticalSpacing="sm">
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>#</Table.Th>
                        <Table.Th>Reg No</Table.Th>
                        <Table.Th>Full Name</Table.Th>
                        <Table.Th>Phone</Table.Th>
                        <Table.Th>Homecell</Table.Th>
                        {canManage && <Table.Th ta="right">Remove</Table.Th>}
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {details.members.map((m, idx) => (
                        <Table.Tr key={m.memberId}>
                          <Table.Td>{idx + 1}</Table.Td>
                          <Table.Td>
                            <Text size="sm" fw={500}>
                              {m.christian.registrationNumber}
                            </Text>
                          </Table.Td>
                          <Table.Td>
                            <Text size="sm" fw={600}>
                              {m.christian.firstName} {m.christian.lastName}
                            </Text>
                          </Table.Td>
                          <Table.Td>{m.christian.phoneNumber}</Table.Td>
                          <Table.Td>{m.christian.homecellName || '—'}</Table.Td>
                          {canManage && (
                            <Table.Td ta="right">
                              <ActionIcon
                                variant="subtle"
                                color="red"
                                title="Remove from Group"
                                onClick={() =>
                                  removeMemberMutation.mutate(m.christianId)
                                }
                              >
                                <IconTrash size={16} />
                              </ActionIcon>
                            </Table.Td>
                          )}
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                </Table.ScrollContainer>
              )}
            </Card>
          </Tabs.Panel>

          {/* TAB 3: PERMISSION & DELAY REQUESTS */}
          <Tabs.Panel value="permissions">
            <Card withBorder padding="lg" radius="md">
              <Title order={4} mb="xs">
                Permission &amp; Delay Requests
              </Title>
              <Text size="xs" c="dimmed" mb="md">
                Requests submitted by group members for upcoming or current-date
                events.{' '}
                {canManage
                  ? 'Only group representers can approve or reject requests.'
                  : 'Administrators have view-only access.'}
              </Text>

              {todayPermissionRequests.length === 0 ? (
                <Text size="sm" c="dimmed">
                  No permission or delay requests for today ({todayKey}).
                </Text>
              ) : (
                <Table.ScrollContainer minWidth={720}>
                  <Table striped highlightOnHover verticalSpacing="sm">
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>Date</Table.Th>
                        <Table.Th>Member</Table.Th>
                        <Table.Th>Type</Table.Th>
                        <Table.Th>Event &amp; Reason</Table.Th>
                        <Table.Th>Status</Table.Th>
                        {canManage && <Table.Th ta="right">Review</Table.Th>}
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {todayPermissionRequests.map((req) => (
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
                          <Table.Td>
                            <Text size="sm" fw={600}>
                              {req.christian
                                ? `${req.christian.firstName} ${req.christian.lastName}`
                                : 'Member'}
                            </Text>
                            {req.christian?.phoneNumber && (
                              <Text size="xs" c="dimmed">
                                {req.christian.phoneNumber}
                              </Text>
                            )}
                          </Table.Td>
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
                                ? 'Permission'
                                : 'Delay'}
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
                              color={
                                req.status === PermissionRequestStatus.APPROVED
                                  ? 'green'
                                  : req.status ===
                                    PermissionRequestStatus.REJECTED
                                    ? 'red'
                                    : 'yellow'
                              }
                              variant="light"
                            >
                              {req.status}
                            </Badge>
                          </Table.Td>
                          {canManage && (
                            <Table.Td ta="right">
                              {req.status === PermissionRequestStatus.PENDING ? (
                                <Group justify="flex-end" gap="xs" wrap="nowrap">
                                  <Button
                                    size="xs"
                                    color="green"
                                    variant="light"
                                    leftSection={<IconCheck size={14} />}
                                    onClick={() => {
                                      setReviewTarget(req);
                                      setReviewAction(
                                        PermissionRequestStatus.APPROVED,
                                      );
                                      setReviewNotes('');
                                    }}
                                  >
                                    Approve
                                  </Button>
                                  <Button
                                    size="xs"
                                    color="red"
                                    variant="light"
                                    leftSection={<IconX size={14} />}
                                    onClick={() => {
                                      setReviewTarget(req);
                                      setReviewAction(
                                        PermissionRequestStatus.REJECTED,
                                      );
                                      setReviewNotes('');
                                    }}
                                  >
                                    Reject
                                  </Button>
                                </Group>
                              ) : (
                                <Text size="xs" c="dimmed">
                                  Reviewed
                                </Text>
                              )}
                            </Table.Td>
                          )}
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                </Table.ScrollContainer>
              )}
            </Card>
          </Tabs.Panel>

          {/* TAB 3: REPORTS */}
          <Tabs.Panel value="reports">
            <Stack gap="md">
              <Card withBorder padding="lg" radius="md">
                <Group justify="space-between" align="flex-end" wrap="wrap" gap="md">
                  <Group gap="sm" align="flex-end" className="no-print">
                    <TextInput
                      label="From Date"
                      type="date"
                      size="xs"
                      value={fromDate}
                      onChange={(e) => setFromDate(e.currentTarget.value)}
                    />
                    <TextInput
                      label="To Date"
                      type="date"
                      size="xs"
                      value={toDate}
                      onChange={(e) => setToDate(e.currentTarget.value)}
                    />
                    {(fromDate !== currentMonthStart ||
                      toDate !== currentMonthEnd) && (
                      <Button
                        size="xs"
                        variant="light"
                        onClick={() => {
                          setFromDate(currentMonthStart);
                          setToDate(currentMonthEnd);
                        }}
                      >
                        Current Month
                      </Button>
                    )}
                    {(fromDate || toDate) && (
                      <Button
                        size="xs"
                        variant="subtle"
                        onClick={() => {
                          setFromDate('');
                          setToDate('');
                        }}
                      >
                        All Time
                      </Button>
                    )}
                  </Group>

                  <Group gap="xs" className="no-print">
                    <Button
                      size="sm"
                      color="indigo"
                      leftSection={<IconDownload size={16} />}
                      onClick={() =>
                        downloadPdfFile(
                          `/attendance/groups/${groupId}/report/pdf${reportQueryString}`,
                          `group-attendance-report-${groupId.slice(0, 8)}.pdf`,
                        )
                      }
                    >
                      Download Group Report PDF
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      leftSection={<IconPrinter size={16} />}
                      onClick={() => window.print()}
                    >
                      Print
                    </Button>
                  </Group>
                </Group>

                {loadingReport || !groupReport ? (
                  <Text size="sm" c="dimmed" mt="md">
                    Generating attendance report...
                  </Text>
                ) : (
                  <Stack gap="lg" mt="lg">
                    <Grid>
                      <Grid.Col span={{ base: 12, sm: 4 }}>
                        <Card withBorder padding="md" radius="md" bg="slate.0">
                          <Text size="xs" fw={700} tt="uppercase" c="dimmed">
                            Group Members
                          </Text>
                          <Text size="xl" fw={800} className="text-[#15294b]">
                            {groupReport.summary.totalMembers}
                          </Text>
                        </Card>
                      </Grid.Col>
                      <Grid.Col span={{ base: 12, sm: 4 }}>
                        <Card withBorder padding="md" radius="md" bg="slate.0">
                          <Text size="xs" fw={700} tt="uppercase" c="dimmed">
                            Events Held
                          </Text>
                          <Text size="xl" fw={800} className="text-[#15294b]">
                            {groupReport.summary.totalEvents}
                          </Text>
                        </Card>
                      </Grid.Col>
                      <Grid.Col span={{ base: 12, sm: 4 }}>
                        <Card withBorder padding="md" radius="md" bg="slate.0">
                          <Text size="xs" fw={700} tt="uppercase" c="dimmed">
                            Overall Attendance Rate
                          </Text>
                          <Text size="xl" fw={800} c="indigo">
                            {groupReport.summary.overallAttendanceRate}%
                          </Text>
                        </Card>
                      </Grid.Col>
                    </Grid>

                    <div>
                      <Title order={4} mb="sm">
                        Member Attendance Summary
                      </Title>
                      {groupReport.members.length === 0 ? (
                        <Text size="sm" c="dimmed">
                          No members in this group yet.
                        </Text>
                      ) : (
                        <Table.ScrollContainer minWidth={640}>
                          <Table striped highlightOnHover verticalSpacing="xs">
                            <Table.Thead>
                              <Table.Tr>
                                <Table.Th>Member</Table.Th>
                                <Table.Th>Phone</Table.Th>
                                <Table.Th>Attended</Table.Th>
                                <Table.Th>Missed</Table.Th>
                                <Table.Th w={180}>Attendance Rate</Table.Th>
                              </Table.Tr>
                            </Table.Thead>
                            <Table.Tbody>
                              {groupReport.members.map((m) => (
                                <Table.Tr key={m.christianId}>
                                  <Table.Td>
                                    <Text fw={600} size="sm">
                                      {m.christian.firstName}{' '}
                                      {m.christian.lastName}
                                    </Text>
                                    <Text size="xs" c="dimmed">
                                      {m.christian.registrationNumber}
                                    </Text>
                                  </Table.Td>
                                  <Table.Td>{m.christian.phoneNumber}</Table.Td>
                                  <Table.Td>
                                    {m.attendedCount} / {m.eventsHeld}
                                  </Table.Td>
                                  <Table.Td>{m.absentCount}</Table.Td>
                                  <Table.Td>
                                    <Group gap="xs" wrap="nowrap">
                                      <Progress
                                        value={m.rate}
                                        color={
                                          m.rate >= 75
                                            ? 'green'
                                            : m.rate >= 50
                                              ? 'yellow'
                                              : 'red'
                                        }
                                        size="sm"
                                        flex={1}
                                      />
                                      <Text size="xs" fw={700} w={36}>
                                        {m.rate}%
                                      </Text>
                                    </Group>
                                  </Table.Td>
                                </Table.Tr>
                              ))}
                            </Table.Tbody>
                          </Table>
                        </Table.ScrollContainer>
                      )}
                    </div>

                    <div>
                      <Title order={4} mb="sm">
                        Events Attendance Log
                      </Title>
                      {groupReport.events.length === 0 ? (
                        <Text size="sm" c="dimmed">
                          No events found in the selected period.
                        </Text>
                      ) : (
                        <Table.ScrollContainer minWidth={640}>
                          <Table striped highlightOnHover verticalSpacing="xs">
                            <Table.Thead>
                              <Table.Tr>
                                <Table.Th>Date</Table.Th>
                                <Table.Th>Event</Table.Th>
                                <Table.Th>Type</Table.Th>
                                <Table.Th>Present</Table.Th>
                                <Table.Th>Rate</Table.Th>
                                <Table.Th ta="right" className="no-print">
                                  PDF
                                </Table.Th>
                              </Table.Tr>
                            </Table.Thead>
                            <Table.Tbody>
                              {groupReport.events.map((ev) => (
                                <Table.Tr key={ev.id}>
                                  <Table.Td>
                                    {new Date(ev.eventDate).toLocaleDateString()}
                                  </Table.Td>
                                  <Table.Td>
                                    <Text fw={600} size="sm">
                                      {ev.title}
                                    </Text>
                                  </Table.Td>
                                  <Table.Td>
                                    <Badge size="xs" variant="light">
                                      {ev.eventType}
                                    </Badge>
                                  </Table.Td>
                                  <Table.Td>
                                    {ev.presentCount} / {ev.totalCount}
                                  </Table.Td>
                                  <Table.Td>
                                    <Badge
                                      color={ev.rate >= 70 ? 'green' : 'indigo'}
                                      variant="light"
                                    >
                                      {ev.rate}%
                                    </Badge>
                                  </Table.Td>
                                  <Table.Td ta="right" className="no-print">
                                    <ActionIcon
                                      variant="subtle"
                                      color="indigo"
                                      title="Download Event PDF"
                                      onClick={() =>
                                        downloadPdfFile(
                                          `/attendance/events/${ev.id}/report/pdf`,
                                          `attendance-${String(ev.eventDate).slice(0, 10)}.pdf`,
                                        )
                                      }
                                    >
                                      <IconDownload size={16} />
                                    </ActionIcon>
                                  </Table.Td>
                                </Table.Tr>
                              ))}
                            </Table.Tbody>
                          </Table>
                        </Table.ScrollContainer>
                      )}
                    </div>
                  </Stack>
                )}
              </Card>
            </Stack>
          </Tabs.Panel>
        </Tabs>

        {/* Modal: Load & Add Christians from Christians Table */}
        <Modal
          opened={addMembersOpen}
          onClose={() => setAddMembersOpen(false)}
          title={`Add Christians to ${details?.group.name || 'Group'}`}
          size="lg"
        >
          <Stack gap="md">
            <TextInput
              placeholder="Search Christians by name, phone number, or reg number..."
              leftSection={<IconSearch size={16} />}
              value={memberSearch}
              onChange={(e) => setMemberSearch(e.currentTarget.value)}
            />

            <Group justify="space-between">
              <Text size="xs" c="dimmed">
                Loaded from Christians directory ({addableDirectory.length}{' '}
                available to add)
              </Text>
              {addableDirectory.length > 0 && (
                <Button
                  size="xs"
                  variant="subtle"
                  onClick={() => {
                    const allIds = addableDirectory.map((c) => c.id);
                    const allSelected = allIds.every((id) =>
                      selectedChristianIds.includes(id),
                    );
                    setSelectedChristianIds(allSelected ? [] : allIds);
                  }}
                >
                  {addableDirectory.every((c) =>
                    selectedChristianIds.includes(c.id),
                  )
                    ? 'Deselect All'
                    : 'Select All Shown'}
                </Button>
              )}
            </Group>

            <div className="max-h-80 overflow-y-auto rounded-md border border-slate-200">
              {loadingDirectory ? (
                <Text size="sm" c="dimmed" p="md">
                  Loading Christians from directory...
                </Text>
              ) : directory.length === 0 ? (
                <Text size="sm" c="dimmed" p="md">
                  No matching Christians found.
                </Text>
              ) : (
                <Table verticalSpacing="xs" highlightOnHover>
                  <Table.Tbody>
                    {directory.map((c) => {
                      const alreadyInGroup = existingMemberIdSet.has(c.id);
                      const checked = selectedChristianIds.includes(c.id);
                      return (
                        <Table.Tr key={c.id}>
                          <Table.Td w={42}>
                            <Checkbox
                              disabled={alreadyInGroup}
                              checked={alreadyInGroup || checked}
                              onChange={(e) => {
                                const isChecked = e.currentTarget.checked;
                                setSelectedChristianIds((prev) =>
                                  isChecked
                                    ? [...prev, c.id]
                                    : prev.filter((id) => id !== c.id),
                                );
                              }}
                            />
                          </Table.Td>
                          <Table.Td>
                            <Text size="sm" fw={600}>
                              {c.firstName} {c.lastName}
                            </Text>
                            <Text size="xs" c="dimmed">
                              {c.registrationNumber} • {c.phoneNumber}
                              {c.homecellName ? ` • ${c.homecellName}` : ''}
                            </Text>
                          </Table.Td>
                          <Table.Td ta="right">
                            {alreadyInGroup && (
                              <Badge size="xs" color="teal" variant="light">
                                In Group
                              </Badge>
                            )}
                          </Table.Td>
                        </Table.Tr>
                      );
                    })}
                  </Table.Tbody>
                </Table>
              )}
            </div>

            <Group justify="flex-end">
              <Button
                variant="subtle"
                onClick={() => setAddMembersOpen(false)}
              >
                Cancel
              </Button>
              <Button
                color="indigo"
                disabled={selectedChristianIds.length === 0}
                loading={addMembersMutation.isPending}
                onClick={() => addMembersMutation.mutate()}
              >
                Add Selected ({selectedChristianIds.length})
              </Button>
            </Group>
          </Stack>
        </Modal>

        {/* Modal: Create Attendance Event */}
        <Modal
          opened={createEventOpen}
          onClose={() => setCreateEventOpen(false)}
          title="Create Attendance Event"
          size="md"
        >
          <Stack gap="md">
            <TextInput
              label="Event Title"
              placeholder="e.g. Thursday Worship Practice, Overnight Prayers"
              required
              value={newEventForm.title}
              onChange={(e) =>
                setNewEventForm({
                  ...newEventForm,
                  title: e.currentTarget.value,
                })
              }
            />

            <Grid>
              <Grid.Col span={6}>
                <Autocomplete
                  label="Event Type"
                  placeholder="Practice, Prayers..."
                  data={EVENT_TYPE_SUGGESTIONS}
                  value={newEventForm.eventType}
                  onChange={(val) =>
                    setNewEventForm({ ...newEventForm, eventType: val })
                  }
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Event Date"
                  type="date"
                  required
                  value={newEventForm.eventDate}
                  onChange={(e) =>
                    setNewEventForm({
                      ...newEventForm,
                      eventDate: e.currentTarget.value,
                    })
                  }
                />
              </Grid.Col>
            </Grid>

            <Textarea
              label="Notes (Optional)"
              placeholder="Topic, venue, or special instructions..."
              minRows={2}
              value={newEventForm.notes}
              onChange={(e) =>
                setNewEventForm({
                  ...newEventForm,
                  notes: e.currentTarget.value,
                })
              }
            />

            <Group justify="flex-end">
              <Button
                variant="subtle"
                onClick={() => setCreateEventOpen(false)}
              >
                Cancel
              </Button>
              <Button
                color="indigo"
                loading={createEventMutation.isPending}
                onClick={() => createEventMutation.mutate()}
              >
                Create Event
              </Button>
            </Group>
          </Stack>
        </Modal>

        {/* Modal: Review Permission / Delay Request */}
        <Modal
          opened={Boolean(reviewTarget)}
          onClose={() => setReviewTarget(null)}
          title={
            reviewAction === PermissionRequestStatus.APPROVED
              ? 'Approve Request'
              : 'Reject Request'
          }
          size="sm"
        >
          <Stack gap="md">
            <Text size="sm">
              {reviewAction === PermissionRequestStatus.APPROVED
                ? 'Approve'
                : 'Reject'}{' '}
              {reviewTarget?.requestType === PermissionRequestType.PERMISSION
                ? 'permission request'
                : 'delay notice'}{' '}
              from{' '}
              <strong>
                {reviewTarget?.christian
                  ? `${reviewTarget.christian.firstName} ${reviewTarget.christian.lastName}`
                  : 'Member'}
              </strong>{' '}
              for{' '}
              <strong>
                {reviewTarget?.requestDate
                  ? new Date(reviewTarget.requestDate).toLocaleDateString()
                  : ''}
              </strong>
              ?
            </Text>
            <TextInput
              label="Notes (Optional)"
              placeholder="Optional note for the member..."
              value={reviewNotes}
              onChange={(e) => setReviewNotes(e.currentTarget.value)}
            />
            <Group justify="flex-end">
              <Button variant="subtle" onClick={() => setReviewTarget(null)}>
                Cancel
              </Button>
              <Button
                color={
                  reviewAction === PermissionRequestStatus.APPROVED
                    ? 'green'
                    : 'red'
                }
                loading={reviewPermissionMutation.isPending}
                onClick={() =>
                  reviewTarget &&
                  reviewPermissionMutation.mutate({
                    requestId: reviewTarget.id,
                    status: reviewAction,
                    notes: reviewNotes,
                  })
                }
              >
                Confirm
              </Button>
            </Group>
          </Stack>
        </Modal>
      </Stack>
    </AppShellLayout>
  );
}

