'use client';

import {
  Badge,
  Button,
  Card,
  Group,
  SimpleGrid,
  Stack,
  Table,
  Text,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  IconBuilding,
  IconX,
} from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import React, { useEffect, useRef, useState } from 'react';
import { AppShellLayout } from '@/components/AppShellLayout';
import { FacilityBookingModal } from '@/components/FacilityBookingModal';
import { FacilityCard } from '@/components/FacilityCard';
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

export default function FacilitiesBookingPortalPage() {
  const queryClient = useQueryClient();
  const [selectedFacility, setSelectedFacility] =
    useState<ChurchFacility | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const handledAutoOpenRef = useRef(false);

  const { data: facilities = [], isLoading: loadingFacilities } = useQuery({
    queryKey: ['public-facilities'],
    queryFn: () => apiFetch<ChurchFacility[]>('/facilities'),
  });

  const { data: myBookings = [], isLoading: loadingBookings } = useQuery({
    queryKey: ['my-facility-bookings'],
    queryFn: () => apiFetch<FacilityBooking[]>('/facilities/bookings/me'),
  });

  useEffect(() => {
    if (handledAutoOpenRef.current || facilities.length === 0) return;
    if (typeof window === 'undefined') return;
    const bookId = new URLSearchParams(window.location.search).get('book');
    if (bookId) {
      const target = facilities.find((f) => f.id === bookId);
      if (target) {
        setSelectedFacility(target);
        setModalOpen(true);
      }
      handledAutoOpenRef.current = true;
    }
  }, [facilities]);

  const cancelMutation = useMutation({
    mutationFn: (bookingId: string) =>
      apiFetch(`/facilities/bookings/${bookingId}/cancel`, {
        method: 'PATCH',
      }),
    onSuccess: () => {
      notifications.show({
        title: 'Reservation Cancelled',
        message: 'Your pending booking request has been cancelled.',
        color: 'orange',
      });
      queryClient.invalidateQueries({ queryKey: ['my-facility-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['admin-facility-bookings'] });
    },
    onError: (err) => {
      notifications.show({
        title: 'Cancel Failed',
        message:
          err instanceof Error ? err.message : 'Unable to cancel booking',
        color: 'red',
      });
    },
  });

  return (
    <AppShellLayout>
      <Stack gap="xl">
        <div>
          <Title order={2}>Church Facilities & Reservations</Title>
          <Text size="sm" c="dimmed">
            Browse available parish facilities and request a reservation. All
            bookings are reviewed and approved by an administrator.
          </Text>
        </div>

        <div>
          <Title order={4} mb="md">
            Available Church Facilities
          </Title>
          {loadingFacilities ? (
            <Text size="sm" c="dimmed">
              Loading facilities...
            </Text>
          ) : facilities.length === 0 ? (
            <Card withBorder padding="xl" radius="md" ta="center">
              <Stack align="center" gap="xs">
                <IconBuilding size={32} className="text-slate-400" />
                <Text size="sm" c="dimmed">
                  No facilities are currently available for booking.
                </Text>
              </Stack>
            </Card>
          ) : (
            <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
              {facilities.map((fac) => (
                <FacilityCard
                  key={fac.id}
                  facility={fac}
                  onBook={(selected) => {
                    setSelectedFacility(selected);
                    setModalOpen(true);
                  }}
                />
              ))}
            </SimpleGrid>
          )}
        </div>

        <Card withBorder padding="lg" radius="md">
          <Title order={4} mb="md">
            My Facility Reservations
          </Title>

          {loadingBookings ? (
            <Text size="sm" c="dimmed">
              Loading your reservations...
            </Text>
          ) : myBookings.length === 0 ? (
            <Text size="sm" c="dimmed">
              You have not submitted any facility booking requests yet.
            </Text>
          ) : (
            <Table.ScrollContainer minWidth={680}>
              <Table striped highlightOnHover verticalSpacing="sm">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Facility</Table.Th>
                    <Table.Th>Date & Time</Table.Th>
                    <Table.Th>Who is Booking &amp; Purpose</Table.Th>
                    <Table.Th>Status</Table.Th>
                    <Table.Th ta="right">Action</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {myBookings.map((b) => (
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
                          <Text size="xs" c="dimmed">
                            {b.notes}
                          </Text>
                        )}
                        {b.rejectionReason && (
                          <Text size="xs" c="red">
                            Note: {b.rejectionReason}
                          </Text>
                        )}
                      </Table.Td>
                      <Table.Td>
                        <Badge
                          color={BOOKING_STATUS_COLORS[b.status]}
                          variant="light"
                        >
                          {b.status === BookingStatus.PENDING
                            ? 'Pending Approval'
                            : b.status}
                        </Badge>
                      </Table.Td>
                      <Table.Td ta="right">
                        {b.status === BookingStatus.PENDING ? (
                          <Button
                            size="xs"
                            variant="subtle"
                            color="red"
                            leftSection={<IconX size={14} />}
                            loading={cancelMutation.isPending}
                            onClick={() => cancelMutation.mutate(b.id)}
                          >
                            Cancel
                          </Button>
                        ) : (
                          <Text size="xs" c="dimmed">
                            —
                          </Text>
                        )}
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Table.ScrollContainer>
          )}
        </Card>

        <FacilityBookingModal
          facility={selectedFacility}
          opened={modalOpen}
          onClose={() => setModalOpen(false)}
        />
      </Stack>
    </AppShellLayout>
  );
}
