'use client';

import {
  ActionIcon,
  Badge,
  Button,
  Card,
  Divider,
  Group,
  Modal,
  MultiSelect,
  Stack,
  Switch,
  Table,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  IconArrowRight,
  IconCalendarEvent,
  IconEdit,
  IconPlus,
  IconTrash,
  IconUserCheck,
  IconUsersGroup,
} from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import React, { useMemo, useState } from 'react';
import { AppShellLayout } from '@/components/AppShellLayout';
import { apiFetch } from '@/services/api';
import { AttendanceGroupSummary, ChristianDirectoryItem } from '@/types';

export default function AdminAttendanceGroupsPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] =
    useState<AttendanceGroupSummary | null>(null);
  const [deleteTarget, setDeleteTarget] =
    useState<AttendanceGroupSummary | null>(null);

  const [formState, setFormState] = useState({
    name: '',
    description: '',
    representerIds: [] as string[],
    isActive: true,
  });

  const { data: groups = [], isLoading } = useQuery({
    queryKey: ['attendance-groups'],
    queryFn: () => apiFetch<AttendanceGroupSummary[]>('/attendance/groups'),
  });

  const { data: christians = [] } = useQuery({
    queryKey: ['attendance-christians-directory', 'admin-picker'],
    queryFn: () =>
      apiFetch<ChristianDirectoryItem[]>('/attendance/christians/directory'),
  });

  const christianOptions = useMemo(
    () =>
      christians.map((c) => ({
        value: c.id,
        label: `${c.firstName} ${c.lastName} (${c.phoneNumber} • ${c.registrationNumber})`,
      })),
    [christians],
  );

  const openCreateModal = () => {
    setEditingGroup(null);
    setFormState({
      name: '',
      description: '',
      representerIds: [],
      isActive: true,
    });
    setModalOpen(true);
  };

  const openEditModal = (group: AttendanceGroupSummary) => {
    setEditingGroup(group);
    const ids =
      group.representerIds && group.representerIds.length > 0
        ? group.representerIds
        : group.representerId
          ? [group.representerId]
          : [];
    setFormState({
      name: group.name,
      description: group.description || '',
      representerIds: ids,
      isActive: Boolean(group.isActive),
    });
    setModalOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: () => {
      if (!formState.name.trim()) {
        throw new Error('Group name is required');
      }
      if (formState.representerIds.length === 0) {
        throw new Error('Please assign at least one group representer');
      }

      const payload = {
        name: formState.name.trim(),
        description: formState.description.trim() || null,
        representerIds: formState.representerIds,
        isActive: formState.isActive,
      };

      if (editingGroup) {
        return apiFetch<AttendanceGroupSummary>(
          `/attendance/groups/${editingGroup.id}`,
          {
            method: 'PUT',
            body: JSON.stringify(payload),
          },
        );
      }

      return apiFetch<AttendanceGroupSummary>('/attendance/groups', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    },
    onSuccess: () => {
      notifications.show({
        title: editingGroup ? 'Group Updated' : 'Group Created',
        message: editingGroup
          ? 'Attendance group updated successfully.'
          : 'Attendance group created and representers assigned.',
        color: 'green',
      });
      queryClient.invalidateQueries({ queryKey: ['attendance-groups'] });
      queryClient.invalidateQueries({ queryKey: ['my-attendance-groups'] });
      setModalOpen(false);
    },
    onError: (err) => {
      notifications.show({
        title: 'Save Failed',
        message: err instanceof Error ? err.message : 'Unable to save group',
        color: 'red',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/attendance/groups/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      notifications.show({
        title: 'Group Deleted',
        message: 'Attendance group has been removed.',
        color: 'orange',
      });
      queryClient.invalidateQueries({ queryKey: ['attendance-groups'] });
      queryClient.invalidateQueries({ queryKey: ['my-attendance-groups'] });
      setDeleteTarget(null);
    },
    onError: (err) => {
      notifications.show({
        title: 'Delete Failed',
        message: err instanceof Error ? err.message : 'Unable to delete group',
        color: 'red',
      });
    },
  });

  return (
    <AppShellLayout requireAdmin>
      <Stack gap="lg">
        <Group justify="space-between" align="flex-end" wrap="wrap">
          <div>
            <Title order={2}>Groups &amp; Attendance Management</Title>
            <Text size="sm" c="dimmed">
              Create church groups (such as Shalom Worship Team or Kanombe
              Cell) and assign one or more group representers to manage members,
              record event attendance, and generate reports.
            </Text>
          </div>
          <Button
            leftSection={<IconPlus size={16} />}
            color="indigo"
            onClick={openCreateModal}
          >
            Create Group
          </Button>
        </Group>

        <Card withBorder padding="lg" radius="md">
          {isLoading ? (
            <Text size="sm" c="dimmed">
              Loading attendance groups...
            </Text>
          ) : groups.length === 0 ? (
            <Stack align="center" py="xl" gap="sm">
              <IconUsersGroup size={38} className="text-slate-400" />
              <Text size="sm" c="dimmed">
                No attendance groups created yet. Create a group and assign
                representers to get started.
              </Text>
              <Button variant="light" onClick={openCreateModal}>
                Create Group
              </Button>
            </Stack>
          ) : (
            <Table.ScrollContainer minWidth={780}>
              <Table striped highlightOnHover verticalSpacing="sm">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Group Name</Table.Th>
                    <Table.Th>Assigned Representers</Table.Th>
                    <Table.Th>Members</Table.Th>
                    <Table.Th>Events</Table.Th>
                    <Table.Th>Status</Table.Th>
                    <Table.Th ta="right">Actions</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {groups.map((g) => {
                    const reps =
                      g.representers && g.representers.length > 0
                        ? g.representers
                        : g.representer
                          ? [g.representer]
                          : [];
                    return (
                      <Table.Tr key={g.id}>
                        <Table.Td>
                          <Text fw={600} size="sm" className="text-[#15294b]">
                            {g.name}
                          </Text>
                          {g.description && (
                            <Text size="xs" c="dimmed" lineClamp={1} maw={260}>
                              {g.description}
                            </Text>
                          )}
                        </Table.Td>
                        <Table.Td>
                          {reps.length > 0 ? (
                            <Group gap={6} wrap="wrap" maw={320}>
                              {reps.map((rep) => (
                                <Badge
                                  key={rep.id}
                                  variant="light"
                                  color="indigo"
                                  leftSection={<IconUserCheck size={12} />}
                                >
                                  {rep.firstName} {rep.lastName}
                                </Badge>
                              ))}
                            </Group>
                          ) : (
                            <Badge color="gray" variant="light">
                              Unassigned
                            </Badge>
                          )}
                        </Table.Td>
                        <Table.Td>
                          <Badge variant="light" color="teal">
                            {g.memberCount} members
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          <Group gap={4} wrap="nowrap">
                            <IconCalendarEvent
                              size={14}
                              className="text-slate-400"
                            />
                            <Text size="sm">{g.eventCount}</Text>
                          </Group>
                        </Table.Td>
                        <Table.Td>
                          <Badge
                            color={g.isActive ? 'green' : 'gray'}
                            variant="light"
                          >
                            {g.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          <Group justify="flex-end" gap="xs" wrap="nowrap">
                            <Button
                              component={Link}
                              href={`/attendance/${g.id}`}
                              size="xs"
                              variant="light"
                              color="indigo"
                              rightSection={<IconArrowRight size={14} />}
                            >
                              Open Attendance
                            </Button>
                            <ActionIcon
                              variant="subtle"
                              color="indigo"
                              title="Edit Group"
                              onClick={() => openEditModal(g)}
                            >
                              <IconEdit size={16} />
                            </ActionIcon>
                            <ActionIcon
                              variant="subtle"
                              color="red"
                              title="Delete Group"
                              onClick={() => setDeleteTarget(g)}
                            >
                              <IconTrash size={16} />
                            </ActionIcon>
                          </Group>
                        </Table.Td>
                      </Table.Tr>
                    );
                  })}
                </Table.Tbody>
              </Table>
            </Table.ScrollContainer>
          )}
        </Card>

        {/* Create / Edit Group Modal */}
        <Modal
          opened={modalOpen}
          onClose={() => setModalOpen(false)}
          title={editingGroup ? 'Edit Attendance Group' : 'Create Church Group'}
          size="md"
        >
          <Stack gap="md">
            <TextInput
              label="Group Name"
              placeholder="e.g. Shalom Worship Team, Kanombe Cell"
              required
              value={formState.name}
              onChange={(e) =>
                setFormState({ ...formState, name: e.currentTarget.value })
              }
            />

            <MultiSelect
              label="Assign Group Representers"
              description="Select one or more Christians who can manage this group and record attendance."
              placeholder="Search Christians by name, phone, or reg no..."
              searchable
              clearable
              required
              data={christianOptions}
              value={formState.representerIds}
              onChange={(vals) =>
                setFormState({ ...formState, representerIds: vals })
              }
            />

            <Textarea
              label="Description (Optional)"
              placeholder="Group focus, meeting schedule, or location..."
              minRows={2}
              value={formState.description}
              onChange={(e) =>
                setFormState({
                  ...formState,
                  description: e.currentTarget.value,
                })
              }
            />

            <Switch
              label="Group is active"
              checked={formState.isActive}
              onChange={(e) =>
                setFormState({
                  ...formState,
                  isActive: e.currentTarget.checked,
                })
              }
            />

            <Divider />

            <Group justify="flex-end">
              <Button variant="subtle" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button
                color="indigo"
                loading={saveMutation.isPending}
                onClick={() => saveMutation.mutate()}
              >
                {editingGroup ? 'Save Changes' : 'Create Group'}
              </Button>
            </Group>
          </Stack>
        </Modal>

        {/* Delete Confirmation Modal */}
        <Modal
          opened={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          title="Delete Attendance Group"
          size="sm"
        >
          <Stack gap="md">
            <Text size="sm">
              Are you sure you want to delete{' '}
              <strong>{deleteTarget?.name}</strong>? All group memberships,
              events, and attendance records will be removed.
            </Text>
            <Group justify="flex-end">
              <Button variant="subtle" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button
                color="red"
                loading={deleteMutation.isPending}
                onClick={() =>
                  deleteTarget && deleteMutation.mutate(deleteTarget.id)
                }
              >
                Delete
              </Button>
            </Group>
          </Stack>
        </Modal>
      </Stack>
    </AppShellLayout>
  );
}
