'use client';

import {
  Badge,
  Button,
  Divider,
  Grid,
  Group,
  Modal,
  Stack,
  Text,
  Textarea,
  TextInput,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconCalendarPlus, IconMapPin, IconUsers } from '@tabler/icons-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import React, { useEffect, useState } from 'react';
import { apiFetch } from '@/services/api';
import { ChurchFacility, FacilityBooking } from '@/types';

interface FacilityBookingModalProps {
  facility: ChurchFacility | null;
  opened: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function FacilityBookingModal({
  facility,
  opened,
  onClose,
  onSuccess,
}: FacilityBookingModalProps) {
  const queryClient = useQueryClient();
  const todayStr = new Date().toISOString().slice(0, 10);

  const [bookingDate, setBookingDate] = useState(todayStr);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('11:00');
  const [purpose, setPurpose] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (opened) {
      setBookingDate(todayStr);
      setStartTime('09:00');
      setEndTime('11:00');
      setPurpose('');
      setNotes('');
    }
  }, [opened, facility?.id, todayStr]);

  const mutation = useMutation({
    mutationFn: () => {
      if (!facility) {
        throw new Error('No facility selected');
      }
      if (!bookingDate) {
        throw new Error('Please choose a booking date');
      }
      if (!startTime || !endTime) {
        throw new Error('Please choose starting and ending times');
      }
      if (startTime >= endTime) {
        throw new Error('Ending time must be later than starting time');
      }
      if (!purpose.trim()) {
        throw new Error('Please enter the purpose of your reservation');
      }

      return apiFetch<FacilityBooking>(`/facilities/${facility.id}/bookings`, {
        method: 'POST',
        body: JSON.stringify({
          bookingDate,
          startTime,
          endTime,
          purpose: purpose.trim(),
          notes: notes.trim() || null,
        }),
      });
    },
    onSuccess: () => {
      notifications.show({
        title: 'Booking Request Submitted',
        message:
          'Your reservation request has been sent to the church administrator for approval.',
        color: 'green',
      });
      queryClient.invalidateQueries({ queryKey: ['my-facility-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['admin-facility-bookings'] });
      onSuccess?.();
      onClose();
    },
    onError: (err) => {
      notifications.show({
        title: 'Reservation Failed',
        message:
          err instanceof Error ? err.message : 'Unable to submit booking',
        color: 'red',
      });
    },
  });

  return (
    <Modal
      opened={opened && Boolean(facility)}
      onClose={onClose}
      title="Book Church Facility"
      size="md"
    >
      {facility && (
        <Stack gap="md">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <Group justify="space-between" align="flex-start" gap="xs">
              <div>
                <Text fw={700} size="md" className="text-[#15294b]">
                  {facility.name}
                </Text>
                <Group gap="md" mt={4}>
                  {facility.capacity && (
                    <Group gap={4}>
                      <IconUsers size={14} className="text-slate-500" />
                      <Text size="xs" c="dimmed">
                        {facility.capacity} seats
                      </Text>
                    </Group>
                  )}
                  {facility.location && (
                    <Group gap={4}>
                      <IconMapPin size={14} className="text-slate-500" />
                      <Text size="xs" c="dimmed">
                        {facility.location}
                      </Text>
                    </Group>
                  )}
                </Group>
              </div>
              <Badge color="yellow" variant="light">
                Requires Admin Approval
              </Badge>
            </Group>
          </div>

          <Grid>
            <Grid.Col span={{ base: 12, sm: 4 }}>
              <TextInput
                label="Date"
                type="date"
                min={todayStr}
                required
                value={bookingDate}
                onChange={(e) => setBookingDate(e.currentTarget.value)}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 6, sm: 4 }}>
              <TextInput
                label="Start Time"
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.currentTarget.value)}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 6, sm: 4 }}>
              <TextInput
                label="End Time"
                type="time"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.currentTarget.value)}
              />
            </Grid.Col>
          </Grid>

          <TextInput
            label="Purpose of Booking"
            placeholder="e.g. Choir Practice, Wedding Reception, Youth Meeting"
            required
            value={purpose}
            onChange={(e) => setPurpose(e.currentTarget.value)}
          />

          <Textarea
            label="Additional Notes (Optional)"
            placeholder="Expected attendees, equipment needed, or setup notes..."
            minRows={2}
            value={notes}
            onChange={(e) => setNotes(e.currentTarget.value)}
          />

          <Divider />

          <Group justify="flex-end">
            <Button variant="subtle" onClick={onClose}>
              Cancel
            </Button>
            <Button
              color="indigo"
              leftSection={<IconCalendarPlus size={16} />}
              loading={mutation.isPending}
              onClick={() => mutation.mutate()}
            >
              Submit Reservation
            </Button>
          </Group>
        </Stack>
      )}
    </Modal>
  );
}

