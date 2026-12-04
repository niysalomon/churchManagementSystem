'use client';

import {
  ActionIcon,
  Badge,
  Button,
  Card,
  Group,
  Modal,
  Select,
  Stack,
  Table,
  Text,
  TextInput,
  Textarea,
  Title,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { zodResolver } from '@hookform/resolvers/zod';
import { notifications } from '@mantine/notifications';
import {
  IconEdit,
  IconEye,
  IconPlus,
  IconPower,
  IconSearch,
} from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { AppShellLayout } from '@/components/AppShellLayout';
import { HomecellValues, homecellSchema } from '@/schemas';
import { apiFetch } from '@/services/api';
import { Homecell, HomecellStatus, PaginatedResponse } from '@/types';

export default function AdminHomecellsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [editing, setEditing] = useState<Homecell | null>(null);
  const [viewing, setViewing] = useState<Homecell | null>(null);
  const [modalOpened, { open: openModal, close: closeModal }] =
    useDisclosure(false);
  const [membersOpened, { open: openMembers, close: closeMembers }] =
    useDisclosure(false);

  const params = new URLSearchParams({ limit: '50' });
  if (search.trim()) params.set('search', search.trim());
  if (statusFilter) params.set('status', statusFilter);

  const { data, isLoading } = useQuery({
    queryKey: ['homecells', params.toString()],
    queryFn: () =>
      apiFetch<PaginatedResponse<Homecell>>(`/homecells?${params.toString()}`),
  });

  const form = useForm<HomecellValues>({
    resolver: zodResolver(homecellSchema),
    defaultValues: {
      name: '',
      description: '',
      location: '',
      leaderName: '',
      leaderPhone: '',
      status: HomecellStatus.ACTIVE,
    },
  });

  const handleOpenCreate = () => {
    setEditing(null);
    form.reset({
      name: '',
      description: '',
      location: '',
      leaderName: '',
      leaderPhone: '',
      status: HomecellStatus.ACTIVE,
    });
    openModal();
  };

  const handleOpenEdit = (hc: Homecell) => {
    setEditing(hc);
    form.reset({
      name: hc.name,
      description: hc.description || '',
      location: hc.location,
      leaderName: hc.leaderName,
      leaderPhone: hc.leaderPhone,
      status: hc.status,
    });
    openModal();
  };

  const handleViewMembers = async (id: string) => {
    const details = await apiFetch<Homecell>(`/homecells/${id}`);
    setViewing(details);
    openMembers();
  };

  const saveMutation = useMutation({
    mutationFn: (values: HomecellValues) =>
      editing
        ? apiFetch(`/homecells/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(values),
        })
        : apiFetch('/homecells', {
          method: 'POST',
          body: JSON.stringify(values),
        }),
    onSuccess: () => {
      notifications.show({
        title: editing ? 'Homecell Updated' : 'Homecell Created',
        message: 'Homecell saved successfully.',
        color: 'green',
      });
      queryClient.invalidateQueries({ queryKey: ['homecells'] });
      closeModal();
    },
    onError: (err) => {
      notifications.show({
        title: 'Error',
        message: err instanceof Error ? err.message : 'Save failed',
        color: 'red',
      });
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: (hc: Homecell) =>
      apiFetch(`/homecells/${hc.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status:
            hc.status === HomecellStatus.ACTIVE
              ? HomecellStatus.INACTIVE
              : HomecellStatus.ACTIVE,
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['homecells'] });
      notifications.show({
        title: 'Status Updated',
        message: 'Homecell status updated.',
        color: 'green',
      });
    },
  });

  return (
    <AppShellLayout requireAdmin>
      <Stack gap="md">
        <Group justify="space-between">
          <div>
            <Title order={2}>Homecells Management</Title>
            <Text size="sm" c="dimmed">
              Create, update, activate/deactivate homecells and view members.
            </Text>
          </div>
          <Button
            leftSection={<IconPlus size={16} />}
            onClick={handleOpenCreate}
          >
            New Homecell
          </Button>
        </Group>

        <Card withBorder padding="md" radius="md">
          <Group grow>
            <TextInput
              placeholder="Search homecell name, location, leader..."
              leftSection={<IconSearch size={16} />}
              value={search}
              onChange={(e) => setSearch(e.currentTarget.value)}
            />
            <Select
              placeholder="Filter by Status"
              clearable
              data={[
                { value: HomecellStatus.ACTIVE, label: 'Active' },
                { value: HomecellStatus.INACTIVE, label: 'Inactive' },
              ]}
              value={statusFilter}
              onChange={setStatusFilter}
            />
          </Group>
        </Card>

        <Card withBorder padding={0} radius="md" className="overflow-x-auto">
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Name</Table.Th>
                <Table.Th>Location</Table.Th>
                <Table.Th>Leader</Table.Th>
                <Table.Th>Leader Phone</Table.Th>
                <Table.Th>Members</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th ta="right">Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {isLoading ? (
                <Table.Tr>
                  <Table.Td colSpan={7}>
                    <Text ta="center" py="md" c="dimmed">
                      Loading homecells...
                    </Text>
                  </Table.Td>
                </Table.Tr>
              ) : (
                data?.items.map((hc) => (
                  <Table.Tr key={hc.id}>
                    <Table.Td fw={600}>{hc.name}</Table.Td>
                    <Table.Td>{hc.location}</Table.Td>
                    <Table.Td>{hc.leaderName}</Table.Td>
                    <Table.Td>{hc.leaderPhone}</Table.Td>
                    <Table.Td>{hc.memberCount ?? 0}</Table.Td>
                    <Table.Td>
                      <Badge
                        color={
                          hc.status === HomecellStatus.ACTIVE ? 'green' : 'gray'
                        }
                        variant="light"
                      >
                        {hc.status}
                      </Badge>
                    </Table.Td>
                    <Table.Td ta="right">
                      <Group justify="flex-end" gap="xs">
                        <ActionIcon
                          variant="subtle"
                          title="View Members"
                          onClick={() => handleViewMembers(hc.id)}
                        >
                          <IconEye size={16} />
                        </ActionIcon>
                        <ActionIcon
                          variant="subtle"
                          title="Edit"
                          onClick={() => handleOpenEdit(hc)}
                        >
                          <IconEdit size={16} />
                        </ActionIcon>
                        <ActionIcon
                          variant="subtle"
                          color={
                            hc.status === HomecellStatus.ACTIVE
                              ? 'orange'
                              : 'green'
                          }
                          title={
                            hc.status === HomecellStatus.ACTIVE
                              ? 'Deactivate'
                              : 'Activate'
                          }
                          onClick={() => toggleStatusMutation.mutate(hc)}
                        >
                          <IconPower size={16} />
                        </ActionIcon>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))
              )}
            </Table.Tbody>
          </Table>
        </Card>

        <Modal
          opened={modalOpened}
          onClose={closeModal}
          title={editing ? 'Edit Homecell' : 'Create Homecell'}
        >
          <form
            onSubmit={form.handleSubmit((vals) => saveMutation.mutate(vals))}
          >
            <Stack gap="sm">
              <TextInput
                label="Homecell Name"
                required
                {...form.register('name')}
                error={form.formState.errors.name?.message}
              />
              <TextInput
                label="Location"
                required
                {...form.register('location')}
                error={form.formState.errors.location?.message}
              />
              <TextInput
                label="Leader Name"
                required
                {...form.register('leaderName')}
                error={form.formState.errors.leaderName?.message}
              />
              <TextInput
                label="Leader Phone"
                required
                {...form.register('leaderPhone')}
                error={form.formState.errors.leaderPhone?.message}
              />
              <Textarea label="Description" {...form.register('description')} />
              <Controller
                name="status"
                control={form.control}
                render={({ field }) => (
                  <Select
                    label="Status"
                    data={[
                      { value: HomecellStatus.ACTIVE, label: 'Active' },
                      { value: HomecellStatus.INACTIVE, label: 'Inactive' },
                    ]}
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              <Group justify="flex-end" mt="md">
                <Button variant="subtle" onClick={closeModal}>
                  Cancel
                </Button>
                <Button type="submit" loading={saveMutation.isPending}>
                  Save Homecell
                </Button>
              </Group>
            </Stack>
          </form>
        </Modal>

        <Modal
          opened={membersOpened}
          onClose={closeMembers}
          title={viewing ? `${viewing.name} — Members` : 'Homecell Members'}
          size="lg"
        >
          {viewing && (
            <Stack gap="sm">
              <Text size="sm" c="dimmed">
                Location: {viewing.location} • Leader: {viewing.leaderName} (
                {viewing.leaderPhone})
              </Text>
              {viewing.christians && viewing.christians.length > 0 ? (
                <Table>
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>Name</Table.Th>
                      <Table.Th>Phone</Table.Th>
                      <Table.Th>Status</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {viewing.christians.map((m) => (
                      <Table.Tr key={m.id}>
                        <Table.Td>
                          {m.firstName} {m.lastName}
                        </Table.Td>
                        <Table.Td>{m.phoneNumber}</Table.Td>
                        <Table.Td>
                          <Badge variant="light">{m.profileStatus}</Badge>
                        </Table.Td>
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                </Table>
              ) : (
                <Text size="sm" c="dimmed">
                  No Christians assigned to this homecell yet.
                </Text>
              )}
            </Stack>
          )}
        </Modal>
      </Stack>
    </AppShellLayout>
  );
}

