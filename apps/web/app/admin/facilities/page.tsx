'use client';

import {
  ActionIcon,
  Badge,
  Button,
  Card,
  Divider,
  Grid,
  Group,
  Modal,
  NumberInput,
  SegmentedControl,
  Stack,
  Switch,
  Table,
  Tabs,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  IconBuilding,
  IconCalendarCheck,
  IconCheck,
  IconEdit,
  IconMapPin,
  IconPhoto,
  IconPlus,
  IconTrash,
  IconUsers,
  IconX,
} from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import React, { useState } from 'react';
import { AppShellLayout } from '@/components/AppShellLayout';
import { EventPhotoField } from '@/components/EventPhotoField';
import { apiFetch } from '@/services/api';
import { BookingStatus, ChurchFacility, FacilityBooking } from '@/types';

const BOOKING_STATUS_COLORS: Record<BookingStatus, string> = {
  [BookingStatus.PENDING]: 'yellow',
  [BookingStatus.APPROVED]: 'green',
  [BookingStatus.REJECTED]: 'red',
  [BookingStatus.CANCELLED]: 'gray',
};

function formatTimeLabel(time: string) {
  const match = /^(\d{2}):(\d{2})$/.exec(time);
  if (!match) return time;
  const h = parseInt(match[1], 10);
  const m = match[2];
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${m} ${suffix}`;
}

export default function AdminFacilitiesPage() {
  const queryClient = useQueryClient();
  const [facilityModalOpen, setFacilityModalOpen] = useState(false);
  const [editingFacility, setEditingFacility] = useState<ChurchFacility | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<ChurchFacility | null>(null);
  const [rejectTarget, setRejectTarget] = useState<FacilityBooking | null>(
    null,
  );
  const [rejectionReason, setRejectionReason] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const [formState, setFormState] = useState({
    name: '',
    capacity: '' as number | string,
    location: '',
    description: '',
    photoUrl: null as string | null,
    isAvailable: true,
  });

  const { data: facilities = [], isLoading: loadingFacilities } = useQuery({
    queryKey: ['admin-facilities'],
    queryFn: () => apiFetch<ChurchFacility[]>('/facilities/admin/all'),
  });

  const { data: bookings = [], isLoading: loadingBookings } = useQuery({
    queryKey: ['admin-facility-bookings'],
    queryFn: () => apiFetch<FacilityBooking[]>('/facilities/bookings/all'),
  });

  const pendingBookingsCount = bookings.filter(
    (b) => b.status === BookingStatus.PENDING,
  ).length;

  const filteredBookings =
    statusFilter === 'ALL'
      ? bookings
      : bookings.filter((b) => b.status === statusFilter);

  const openCreateModal = () => {
    setEditingFacility(null);
    setFormState({
      name: '',
      capacity: '',
      location: '',
      description: '',
      photoUrl: null,
      isAvailable: true,
    });
    setFacilityModalOpen(true);
  };

  const openEditModal = (facility: ChurchFacility) => {
    setEditingFacility(facility);
    setFormState({
      name: facility.name,
      capacity: facility.capacity ?? '',
      location: facility.location || '',
      description: facility.description || '',
      photoUrl: facility.photoUrl || null,
      isAvailable: Boolean(facility.isAvailable),
    });
    setFacilityModalOpen(true);
  };

  const saveFacilityMutation = useMutation({
    mutationFn: () => {
      if (!formState.name.trim()) {
        throw new Error('Facility name is required');
      }
      const capacityNum =
        formState.capacity === '' ? null : Number(formState.capacity);

      const payload = {
        name: formState.name.trim(),
        capacity:
          capacityNum && !Number.isNaN(capacityNum) ? capacityNum : null,
        location: formState.location.trim() || null,
        description: formState.description.trim() || null,
        photoUrl: formState.photoUrl || null,
        isAvailable: formState.isAvailable,
      };

      if (editingFacility) {
        return apiFetch<ChurchFacility>(`/facilities/${editingFacility.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      }

      return apiFetch<ChurchFacility>('/facilities', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    },
    onSuccess: () => {
      notifications.show({
        title: editingFacility ? 'Facility Updated' : 'Facility Registered',
        message: editingFacility
          ? 'Facility details have been updated.'
          : 'New church facility registered successfully.',
        color: 'green',
      });
      queryClient.invalidateQueries({ queryKey: ['admin-facilities'] });
      queryClient.invalidateQueries({ queryKey: ['public-facilities'] });
      setFacilityModalOpen(false);
    },
    onError: (err) => {
      notifications.show({
        title: 'Save Failed',
        message:
          err instanceof Error ? err.message : 'Unable to save facility',
        color: 'red',
      });
    },
  });

  const deleteFacilityMutation = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/facilities/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      notifications.show({
        title: 'Facility Removed',
        message: 'Facility has been deleted.',
        color: 'orange',
      });
      queryClient.invalidateQueries({ queryKey: ['admin-facilities'] });
      queryClient.invalidateQueries({ queryKey: ['public-facilities'] });
      queryClient.invalidateQueries({ queryKey: ['admin-facility-bookings'] });
      setDeleteTarget(null);
    },
    onError: (err) => {
      notifications.show({
        title: 'Delete Failed',
        message:
          err instanceof Error ? err.message : 'Unable to delete facility',
        color: 'red',
      });
    },
  });

  const approveBookingMutation = useMutation({
    mutationFn: (bookingId: string) =>
      apiFetch(`/facilities/bookings/${bookingId}/approve`, {
        method: 'PATCH',
      }),
    onSuccess: () => {
      notifications.show({
        title: 'Booking Approved',
        message: 'The facility reservation has been approved.',
        color: 'green',
      });
      queryClient.invalidateQueries({ queryKey: ['admin-facility-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['my-facility-bookings'] });
    },
    onError: (err) => {
      notifications.show({
        title: 'Approval Failed',
        message:
          err instanceof Error ? err.message : 'Unable to approve booking',
        color: 'red',
      });
    },
  });

  const rejectBookingMutation = useMutation({
    mutationFn: ({
      bookingId,
      reason,
    }: {
      bookingId: string;
      reason: string;
    }) =>
      apiFetch(`/facilities/bookings/${bookingId}/reject`, {
        method: 'PATCH',
        body: JSON.stringify({ rejectionReason: reason.trim() || null }),
      }),
    onSuccess: () => {
      notifications.show({
        title: 'Booking Rejected',
        message: 'The reservation request has been rejected.',
        color: 'orange',
      });
      queryClient.invalidateQueries({ queryKey: ['admin-facility-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['my-facility-bookings'] });
      setRejectTarget(null);
      setRejectionReason('');
    },
    onError: (err) => {
      notifications.show({
        title: 'Rejection Failed',
        message:
          err instanceof Error ? err.message : 'Unable to reject booking',
        color: 'red',
      });
    },
  });

  return (
    <AppShellLayout requireAdmin>
      <Stack gap="lg">
        <Group justify="space-between" align="flex-end" wrap="wrap">
          <div>
            <Title order={2}>Church Facilities & Reservations</Title>
            <Text size="sm" c="dimmed">
              Register parish facilities and approve or reject member booking
              requests.
            </Text>
          </div>
          <Button
            leftSection={<IconPlus size={16} />}
            color="indigo"
            onClick={openCreateModal}
          >
            Register Facility
          </Button>
        </Group>

        <Tabs defaultValue="bookings">
          <Tabs.List mb="md">
            <Tabs.Tab
              value="bookings"
              leftSection={<IconCalendarCheck size={16} />}
              rightSection={
                pendingBookingsCount > 0 ? (
                  <Badge size="xs" color="yellow" variant="filled" circle>
                    {pendingBookingsCount}
                  </Badge>
                ) : null
              }
            >
              Booking Requests ({bookings.length})
            </Tabs.Tab>
            <Tabs.Tab
              value="facilities"
              leftSection={<IconBuilding size={16} />}
            >
              Registered Facilities ({facilities.length})
            </Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="bookings">
            <Card withBorder padding="lg" radius="md">
              <Group justify="space-between" mb="md" wrap="wrap" gap="sm">
                <Text fw={600} size="sm">
                  Reservation Requests
                </Text>
                <SegmentedControl
                  size="xs"
                  value={statusFilter}
                  onChange={setStatusFilter}
                  data={[
                    { label: 'All', value: 'ALL' },
                    { label: 'Pending', value: BookingStatus.PENDING },
                    { label: 'Approved', value: BookingStatus.APPROVED },
                    { label: 'Rejected', value: BookingStatus.REJECTED },
                  ]}
                />
              </Group>

              {loadingBookings ? (
                <Text size="sm" c="dimmed">
                  Loading reservation requests...
                </Text>
              ) : filteredBookings.length === 0 ? (
                <Stack align="center" py="xl" gap="xs">
                  <IconCalendarCheck size={34} className="text-slate-400" />
                  <Text size="sm" c="dimmed">
                    No facility booking requests match this filter.
                  </Text>
                </Stack>
              ) : (
                <Table.ScrollContainer minWidth={780}>
                  <Table striped highlightOnHover verticalSpacing="sm">
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>Facility</Table.Th>
                        <Table.Th>Requested By</Table.Th>
                        <Table.Th>Date & Time</Table.Th>
                        <Table.Th>Who is Booking &amp; Purpose</Table.Th>
                        <Table.Th>Status</Table.Th>
                        <Table.Th ta="right">Actions</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {filteredBookings.map((b) => (
                        <Table.Tr key={b.id}>
                          <Table.Td>
                            <Text fw={600} size="sm">
                              {b.facility?.name || 'Facility'}
                            </Text>
                            {b.facility?.location && (
                              <Text size="xs" c="dimmed">
                                {b.facility.location}
                              </Text>
                            )}
                          </Table.Td>
                          <Table.Td>
                            <Text fw={500} size="sm">
                              {b.christian
                                ? `${b.christian.firstName} ${b.christian.lastName}`
                                : 'Member'}
                            </Text>
                            {b.christian?.phoneNumber && (
                              <Text size="xs" c="dimmed">
                                {b.christian.phoneNumber}
                              </Text>
                            )}
                          </Table.Td>
                          <Table.Td>
                            <Text size="sm" fw={500}>
                              {new Date(b.bookingDate).toLocaleDateString()}
                            </Text>
                            <Text size="xs" c="dimmed">
                              {formatTimeLabel(b.startTime)} –{' '}
                              {formatTimeLabel(b.endTime)}
                            </Text>
                          </Table.Td>
                          <Table.Td>
                            <Text size="sm" fw={500}>
                              {b.purpose}
                            </Text>
                            {b.notes && (
                              <Text size="xs" c="dimmed" lineClamp={1} maw={240}>
                                {b.notes}
                              </Text>
                            )}
                            {b.rejectionReason && (
                              <Text size="xs" c="red">
                                Reason: {b.rejectionReason}
                              </Text>
                            )}
                          </Table.Td>
                          <Table.Td>
                            <Badge
                              color={BOOKING_STATUS_COLORS[b.status]}
                              variant="light"
                            >
                              {b.status}
                            </Badge>
                          </Table.Td>
                          <Table.Td>
                            <Group justify="flex-end" gap="xs" wrap="nowrap">
                              {b.status === BookingStatus.PENDING ? (
                                <>
                                  <Button
                                    size="xs"
                                    color="green"
                                    variant="light"
                                    leftSection={<IconCheck size={14} />}
                                    loading={approveBookingMutation.isPending}
                                    onClick={() =>
                                      approveBookingMutation.mutate(b.id)
                                    }
                                  >
                                    Approve
                                  </Button>
                                  <Button
                                    size="xs"
                                    color="red"
                                    variant="light"
                                    leftSection={<IconX size={14} />}
                                    onClick={() => {
                                      setRejectTarget(b);
                                      setRejectionReason('');
                                    }}
                                  >
                                    Reject
                                  </Button>
                                </>
                              ) : (
                                <Text size="xs" c="dimmed">
                                  Reviewed
                                </Text>
                              )}
                            </Group>
                          </Table.Td>
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                </Table.ScrollContainer>
              )}
            </Card>
          </Tabs.Panel>

          <Tabs.Panel value="facilities">
            <Card withBorder padding="lg" radius="md">
              {loadingFacilities ? (
                <Text size="sm" c="dimmed">
                  Loading facilities...
                </Text>
              ) : facilities.length === 0 ? (
                <Stack align="center" py="xl" gap="sm">
                  <IconBuilding size={36} className="text-slate-400" />
                  <Text size="sm" c="dimmed">
                    No church facilities registered yet. Add your first room,
                    hall, or sanctuary!
                  </Text>
                  <Button variant="light" onClick={openCreateModal}>
                    Register Facility
                  </Button>
                </Stack>
              ) : (
                <Table.ScrollContainer minWidth={720}>
                  <Table striped highlightOnHover verticalSpacing="sm">
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>Photo</Table.Th>
                        <Table.Th>Facility</Table.Th>
                        <Table.Th>Capacity</Table.Th>
                        <Table.Th>Location</Table.Th>
                        <Table.Th>Availability</Table.Th>
                        <Table.Th ta="right">Actions</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {facilities.map((fac) => (
                        <Table.Tr key={fac.id}>
                          <Table.Td>
                            {fac.photoUrl ? (
                              <img
                                src={fac.photoUrl}
                                alt={fac.name}
                                className="h-12 w-20 rounded-md border border-slate-200 object-cover"
                              />
                            ) : (
                              <div className="flex h-12 w-20 items-center justify-center rounded-md border border-dashed border-slate-300 bg-slate-50 text-slate-400">
                                <IconPhoto size={18} />
                              </div>
                            )}
                          </Table.Td>
                          <Table.Td>
                            <Text fw={600} size="sm">
                              {fac.name}
                            </Text>
                            {fac.description && (
                              <Text size="xs" c="dimmed" lineClamp={1} maw={280}>
                                {fac.description}
                              </Text>
                            )}
                          </Table.Td>
                          <Table.Td>
                            {fac.capacity ? (
                              <Group gap={4} wrap="nowrap">
                                <IconUsers size={14} className="text-slate-400" />
                                <Text size="sm">{fac.capacity} seats</Text>
                              </Group>
                            ) : (
                              <Text size="xs" c="dimmed">
                                —
                              </Text>
                            )}
                          </Table.Td>
                          <Table.Td>
                            {fac.location ? (
                              <Group gap={4} wrap="nowrap">
                                <IconMapPin size={14} className="text-slate-400" />
                                <Text size="sm">{fac.location}</Text>
                              </Group>
                            ) : (
                              <Text size="xs" c="dimmed">
                                —
                              </Text>
                            )}
                          </Table.Td>
                          <Table.Td>
                            <Badge
                              color={fac.isAvailable ? 'green' : 'gray'}
                              variant="light"
                            >
                              {fac.isAvailable ? 'Available' : 'Unavailable'}
                            </Badge>
                          </Table.Td>
                          <Table.Td>
                            <Group justify="flex-end" gap="xs" wrap="nowrap">
                              <ActionIcon
                                variant="subtle"
                                color="indigo"
                                title="Edit Facility"
                                onClick={() => openEditModal(fac)}
                              >
                                <IconEdit size={16} />
                              </ActionIcon>
                              <ActionIcon
                                variant="subtle"
                                color="red"
                                title="Delete Facility"
                                onClick={() => setDeleteTarget(fac)}
                              >
                                <IconTrash size={16} />
                              </ActionIcon>
                            </Group>
                          </Table.Td>
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                </Table.ScrollContainer>
              )}
            </Card>
          </Tabs.Panel>
        </Tabs>

        {/* Register / Edit Facility Modal */}
        <Modal
          opened={facilityModalOpen}
          onClose={() => setFacilityModalOpen(false)}
          title={editingFacility ? 'Edit Church Facility' : 'Register Facility'}
          size="lg"
        >
          <Stack gap="md">
            <TextInput
              label="Facility Name"
              placeholder="e.g. Main Sanctuary, Conference Hall, Youth Center"
              required
              value={formState.name}
              onChange={(e) =>
                setFormState({ ...formState, name: e.currentTarget.value })
              }
            />

            <Grid>
              <Grid.Col span={{ base: 12, sm: 5 }}>
                <NumberInput
                  label="Capacity (People, Optional)"
                  placeholder="e.g. 200"
                  min={1}
                  value={formState.capacity}
                  onChange={(val) =>
                    setFormState({ ...formState, capacity: val })
                  }
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, sm: 7 }}>
                <TextInput
                  label="Location (Optional)"
                  placeholder="e.g. EAR Remera Main Compound, 1st Floor"
                  value={formState.location}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      location: e.currentTarget.value,
                    })
                  }
                />
              </Grid.Col>
            </Grid>

            <Textarea
              label="Description (Optional)"
              placeholder="Equipment, seating arrangement, or booking guidelines..."
              minRows={3}
              value={formState.description}
              onChange={(e) =>
                setFormState({
                  ...formState,
                  description: e.currentTarget.value,
                })
              }
            />

            <EventPhotoField
              label="Facility Photo (Optional)"
              placeholderText="Click to upload an optional facility photo (JPG, PNG, WebP)"
              value={formState.photoUrl}
              onChange={(photoUrl) =>
                setFormState({ ...formState, photoUrl })
              }
            />

            <Switch
              label="Available for member booking"
              checked={formState.isAvailable}
              onChange={(e) =>
                setFormState({
                  ...formState,
                  isAvailable: e.currentTarget.checked,
                })
              }
            />

            <Divider />

            <Group justify="flex-end">
              <Button
                variant="subtle"
                onClick={() => setFacilityModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                color="indigo"
                loading={saveFacilityMutation.isPending}
                onClick={() => saveFacilityMutation.mutate()}
              >
                {editingFacility ? 'Save Changes' : 'Register Facility'}
              </Button>
            </Group>
          </Stack>
        </Modal>

        {/* Reject Booking Modal */}
        <Modal
          opened={Boolean(rejectTarget)}
          onClose={() => setRejectTarget(null)}
          title="Reject Facility Booking"
          size="sm"
        >
          <Stack gap="md">
            <Text size="sm">
              Reject reservation for{' '}
              <strong>{rejectTarget?.facility?.name}</strong> on{' '}
              <strong>
                {rejectTarget?.bookingDate
                  ? new Date(rejectTarget.bookingDate).toLocaleDateString()
                  : ''}
              </strong>
              ?
            </Text>
            <TextInput
              label="Reason (Optional)"
              placeholder="e.g. Conflict with parish event"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.currentTarget.value)}
            />
            <Group justify="flex-end">
              <Button variant="subtle" onClick={() => setRejectTarget(null)}>
                Cancel
              </Button>
              <Button
                color="red"
                loading={rejectBookingMutation.isPending}
                onClick={() =>
                  rejectTarget &&
                  rejectBookingMutation.mutate({
                    bookingId: rejectTarget.id,
                    reason: rejectionReason,
                  })
                }
              >
                Confirm Reject
              </Button>
            </Group>
          </Stack>
        </Modal>

        {/* Delete Facility Modal */}
        <Modal
          opened={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          title="Delete Facility"
          size="sm"
        >
          <Stack gap="md">
            <Text size="sm">
              Are you sure you want to delete{' '}
              <strong>{deleteTarget?.name}</strong>? Any linked bookings will
              also be removed.
            </Text>
            <Group justify="flex-end">
              <Button variant="subtle" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button
                color="red"
                loading={deleteFacilityMutation.isPending}
                onClick={() =>
                  deleteTarget && deleteFacilityMutation.mutate(deleteTarget.id)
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

