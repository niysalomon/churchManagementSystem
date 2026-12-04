'use client';

import {
  ActionIcon,
  Avatar,
  Badge,
  Button,
  Card,
  Group,
  Menu,
  Pagination,
  Select,
  Stack,
  Switch,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  IconAward,
  IconBan,
  IconCalendarEvent,
  IconCheck,
  IconDotsVertical,
  IconEye,
  IconFileCertificate,
  IconHeartHandshake,
  IconNotes,
  IconRestore,
  IconSearch,
  IconTrash,
  IconUserPlus,
} from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { AppShellLayout } from '@/components/AppShellLayout';
import {
  ChristianActionModalType,
  ChristianActionsModals,
} from '@/components/ChristianActionsModals';
import { apiFetch } from '@/services/api';
import {
  Christian,
  ChristianCertificate,
  Gender,
  Homecell,
  PaginatedResponse,
  ProfileStatus,
} from '@/types';

const STATUS_COLOR: Record<ProfileStatus, string> = {
  [ProfileStatus.ACTIVE]: 'green',
  [ProfileStatus.PENDING]: 'yellow',
  [ProfileStatus.INACTIVE]: 'gray',
  [ProfileStatus.SUSPENDED]: 'red',
};

export default function AdminChristiansPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [genderFilter, setGenderFilter] = useState<string | null>(null);
  const [homecellFilter, setHomecellFilter] = useState<string | null>(null);
  const [onlyDeleted, setOnlyDeleted] = useState(false);
  const [selectedChristian, setSelectedChristian] = useState<Christian | null>(
    null,
  );
  const [activeModal, setActiveModal] =
    useState<ChristianActionModalType>(null);

  const openActionModal = (
    christian: Christian,
    modal: ChristianActionModalType,
  ) => {
    setSelectedChristian(christian);
    setActiveModal(modal);
  };

  const queryParams = new URLSearchParams({
    page: String(page),
    limit: '10',
  });
  if (search.trim()) queryParams.set('search', search.trim());
  if (statusFilter) queryParams.set('profileStatus', statusFilter);
  if (genderFilter) queryParams.set('gender', genderFilter);
  if (homecellFilter) queryParams.set('homecellId', homecellFilter);
  if (onlyDeleted) queryParams.set('onlyDeleted', 'true');

  const { data, isLoading } = useQuery({
    queryKey: ['christians', queryParams.toString()],
    queryFn: () =>
      apiFetch<PaginatedResponse<Christian>>(
        `/christians?${queryParams.toString()}`,
      ),
  });

  const { data: homecells } = useQuery({
    queryKey: ['homecells', 'all-filter'],
    queryFn: () => apiFetch<PaginatedResponse<Homecell>>('/homecells?limit=100'),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['christians'] });
    queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
  };

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ProfileStatus }) =>
      apiFetch(`/christians/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ profileStatus: status }),
      }),
    onSuccess: () => {
      notifications.show({ title: 'Status Updated', message: 'Christian status updated.', color: 'green' });
      invalidate();
    },
    onError: (err) => {
      notifications.show({ title: 'Error', message: err instanceof Error ? err.message : 'Failed', color: 'red' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/christians/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      notifications.show({ title: 'Deleted', message: 'Christian record soft-deleted.', color: 'orange' });
      invalidate();
    },
    onError: (err) => {
      notifications.show({ title: 'Error', message: err instanceof Error ? err.message : 'Failed', color: 'red' });
    },
  });

  const restoreMutation = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/christians/${id}/restore`, { method: 'PATCH' }),
    onSuccess: () => {
      notifications.show({ title: 'Restored', message: 'Christian record restored.', color: 'green' });
      invalidate();
    },
  });

  const generateCertMutation = useMutation({
    mutationFn: (christianId: string) =>
      apiFetch<ChristianCertificate>(`/certificates/christians/${christianId}`, {
        method: 'POST',
      }),
    onSuccess: (cert) => {
      notifications.show({
        title: 'Certificate Ready',
        message: `Certificate ${cert.certificateNumber} generated.`,
        color: 'green',
      });
      router.push(`/certificates/${cert.id}`);
    },
    onError: (err) => {
      notifications.show({
        title: 'Cannot Generate Certificate',
        message: err instanceof Error ? err.message : 'Failed',
        color: 'red',
      });
    },
  });

  return (
    <AppShellLayout requireAdmin>
      <Stack gap="md">
        <Group justify="space-between">
          <div>
            <Title order={2}>Christians Management</Title>
            <Text size="sm" c="dimmed">
              Search, filter, approve, manage accounts, and issue certificates.
            </Text>
          </div>
          <Button
            component={Link}
            href="/admin/christians/register"
            leftSection={<IconUserPlus size={16} />}
          >
            Register Christian
          </Button>
        </Group>

        <Card withBorder padding="md" radius="md">
          <Group grow>
            <TextInput
              placeholder="Search name, email, phone, reg no..."
              leftSection={<IconSearch size={16} />}
              value={search}
              onChange={(e) => {
                setSearch(e.currentTarget.value);
                setPage(1);
              }}
            />
            <Select
              placeholder="Filter by Status"
              clearable
              data={Object.values(ProfileStatus)}
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                setPage(1);
              }}
            />
            <Select
              placeholder="Filter by Gender"
              clearable
              data={[
                { value: Gender.MALE, label: 'Male' },
                { value: Gender.FEMALE, label: 'Female' },
              ]}
              value={genderFilter}
              onChange={(val) => {
                setGenderFilter(val);
                setPage(1);
              }}
            />
            <Select
              placeholder="Filter by Homecell"
              clearable
              searchable
              data={(homecells?.items || []).map((h) => ({
                value: h.id,
                label: h.name,
              }))}
              value={homecellFilter}
              onChange={(val) => {
                setHomecellFilter(val);
                setPage(1);
              }}
            />
          </Group>
          <Group mt="sm">
            <Switch
              label="Show Deleted Records (for restoration)"
              checked={onlyDeleted}
              onChange={(e) => {
                setOnlyDeleted(e.currentTarget.checked);
                setPage(1);
              }}
            />
          </Group>
        </Card>

        <Card withBorder padding={0} radius="md" className="overflow-x-auto">
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Full Name</Table.Th>
                <Table.Th>Phone Number</Table.Th>
                <Table.Th>Email</Table.Th>
                <Table.Th>Gender</Table.Th>
                <Table.Th>Homecell</Table.Th>
                <Table.Th>Reg. Date</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th ta="right">Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {isLoading ? (
                <Table.Tr>
                  <Table.Td colSpan={8}>
                    <Text ta="center" py="md" c="dimmed">
                      Loading Christians...
                    </Text>
                  </Table.Td>
                </Table.Tr>
              ) : data?.items.length === 0 ? (
                <Table.Tr>
                  <Table.Td colSpan={8}>
                    <Text ta="center" py="md" c="dimmed">
                      No Christian records match your filters.
                    </Text>
                  </Table.Td>
                </Table.Tr>
              ) : (
                data?.items.map((c) => (
                  <Table.Tr key={c.id}>
                    <Table.Td>
                      <Group gap="sm" wrap="nowrap">
                        <Avatar
                          src={c.profilePictureUrl || undefined}
                          size={34}
                          radius="xl"
                          color="indigo"
                        >
                          {c.firstName[0]}
                          {c.lastName[0]}
                        </Avatar>
                        <div>
                          <Text fw={600} size="sm">
                            {c.firstName} {c.lastName}
                          </Text>
                          <Text size="xs" c="dimmed">
                            {c.registrationNumber}
                          </Text>
                        </div>
                      </Group>
                    </Table.Td>
                    <Table.Td>{c.phoneNumber}</Table.Td>
                    <Table.Td>{c.email || '—'}</Table.Td>
                    <Table.Td>{c.gender === Gender.MALE ? 'Male' : 'Female'}</Table.Td>
                    <Table.Td>{c.homecell?.name || 'Unassigned'}</Table.Td>
                    <Table.Td>
                      {new Date(c.createdAt).toLocaleDateString()}
                    </Table.Td>
                    <Table.Td>
                      <Badge color={STATUS_COLOR[c.profileStatus]} variant="light">
                        {c.profileStatus}
                      </Badge>
                    </Table.Td>
                    <Table.Td ta="right">
                      <Group justify="flex-end" gap="xs">
                        <ActionIcon
                          component={Link}
                          href={`/admin/christians/${c.id}`}
                          variant="subtle"
                          title="View Details"
                        >
                          <IconEye size={16} />
                        </ActionIcon>
                        <Menu position="bottom-end" withinPortal>
                          <Menu.Target>
                            <ActionIcon variant="subtle">
                              <IconDotsVertical size={16} />
                            </ActionIcon>
                          </Menu.Target>
                          <Menu.Dropdown>
                            {!c.isDeleted ? (
                              <>
                                <Menu.Item
                                  component={Link}
                                  href={`/admin/christians/${c.id}`}
                                  leftSection={<IconEye size={14} />}
                                >
                                  View / Edit Details
                                </Menu.Item>
                                {c.profileStatus !== ProfileStatus.ACTIVE && (
                                  <Menu.Item
                                    color="green"
                                    leftSection={<IconCheck size={14} />}
                                    onClick={() =>
                                      statusMutation.mutate({
                                        id: c.id,
                                        status: ProfileStatus.ACTIVE,
                                      })
                                    }
                                  >
                                    Approve / Activate
                                  </Menu.Item>
                                )}
                                {c.profileStatus !== ProfileStatus.SUSPENDED && (
                                  <Menu.Item
                                    color="orange"
                                    leftSection={<IconBan size={14} />}
                                    onClick={() =>
                                      statusMutation.mutate({
                                        id: c.id,
                                        status: ProfileStatus.SUSPENDED,
                                      })
                                    }
                                  >
                                    Suspend Account
                                  </Menu.Item>
                                )}
                                {c.profileStatus === ProfileStatus.ACTIVE && (
                                  <>
                                    <Menu.Item
                                      color="indigo"
                                      leftSection={<IconAward size={14} />}
                                      onClick={() =>
                                        generateCertMutation.mutate(c.id)
                                      }
                                    >
                                      Generate Certificate
                                    </Menu.Item>
                                    <Menu.Item
                                      color="blue"
                                      leftSection={
                                        <IconFileCertificate size={14} />
                                      }
                                      onClick={() =>
                                        openActionModal(c, 'recommendation')
                                      }
                                    >
                                      Christian Recommendation
                                    </Menu.Item>
                                    <Menu.Item
                                      color="pink"
                                      leftSection={
                                        <IconHeartHandshake size={14} />
                                      }
                                      onClick={() =>
                                        openActionModal(c, 'marriage')
                                      }
                                    >
                                      Marriage Certificate
                                    </Menu.Item>
                                  </>
                                )}
                                <Menu.Divider />
                                <Menu.Label>Pastoral Care</Menu.Label>
                                <Menu.Item
                                  leftSection={<IconNotes size={14} />}
                                  onClick={() => openActionModal(c, 'notes')}
                                >
                                  Notes
                                </Menu.Item>
                                <Menu.Item
                                  color="teal"
                                  leftSection={<IconCalendarEvent size={14} />}
                                  onClick={() => openActionModal(c, 'visits')}
                                >
                                  Plan Visits
                                </Menu.Item>
                                <Menu.Divider />
                                <Menu.Item
                                  color="red"
                                  leftSection={<IconTrash size={14} />}
                                  onClick={() => deleteMutation.mutate(c.id)}
                                >
                                  Soft Delete
                                </Menu.Item>
                              </>
                            ) : (
                              <Menu.Item
                                color="green"
                                leftSection={<IconRestore size={14} />}
                                onClick={() => restoreMutation.mutate(c.id)}
                              >
                                Restore Record
                              </Menu.Item>
                            )}
                          </Menu.Dropdown>
                        </Menu>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))
              )}
            </Table.Tbody>
          </Table>
        </Card>

        {data && data.meta.totalPages > 1 && (
          <Group justify="center">
            <Pagination
              total={data.meta.totalPages}
              value={page}
              onChange={setPage}
            />
          </Group>
        )}

        <ChristianActionsModals
          christian={selectedChristian}
          activeModal={activeModal}
          onClose={() => setActiveModal(null)}
        />
      </Stack>
    </AppShellLayout>
  );
}

