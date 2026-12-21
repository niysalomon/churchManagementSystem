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

function getLocalTodayStr(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function getLocalTimeStr(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function getDefaultTimeSlot(nowTime: string): { start: string; end: string } {
  if (nowTime < '09:00') {
    return { start: '09:00', end: '11:00' };
  }
  const [hStr] = nowTime.split(':');
  const nextHour = Math.min(22, parseInt(hStr, 10) + 1);
  const endHour = Math.min(23, nextHour + 1);
  return {
    start: `${String(nextHour).padStart(2, '0')}:00`,
    end: `${String(endHour).padStart(2, '0')}:00`,
  };
}

export function FacilityBookingModal({
  facility,
  opened,
  onClose,
  onSuccess,
}: FacilityBookingModalProps) {
  const queryClient = useQueryClient();
  const todayStr = getLocalTodayStr();
  const currentTimeStr = getLocalTimeStr();

  const [bookingDate, setBookingDate] = useState(todayStr);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('11:00');
  const [purpose, setPurpose] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (opened) {
      const today = getLocalTodayStr();
      const nowTime = getLocalTimeStr();
      const slot = getDefaultTimeSlot(nowTime);
      setBookingDate(today);
      setStartTime(slot.start);
      setEndTime(slot.end);
      setPurpose('');
      setNotes('');
    }
  }, [opened, facility?.id]);

  const mutation = useMutation({
    mutationFn: () => {
      if (!facility) {
        throw new Error('No facility selected');
      }
      if (!bookingDate) {
        throw new Error('Please choose a booking date');
      }
      const latestToday = getLocalTodayStr();
      const latestTime = getLocalTimeStr();
      if (bookingDate < latestToday) {
        throw new Error('Past dates cannot be booked');
      }
      if (!startTime || !endTime) {
        throw new Error('Please choose starting and ending times');
      }
      if (bookingDate === latestToday && startTime < latestTime) {
        throw new Error('Past time cannot be booked for today');
      }
      if (startTime >= endTime) {
        throw new Error('Ending time must be later than starting time');
      }
      if (!purpose.trim()) {
        throw new Error('Please enter who is booking');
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
                min={bookingDate === todayStr ? currentTimeStr : undefined}
                required
                value={startTime}
                onChange={(e) => setStartTime(e.currentTarget.value)}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 6, sm: 4 }}>
              <TextInput
                label="End Time"
                type="time"
                min={
                  startTime ||
                  (bookingDate === todayStr ? currentTimeStr : undefined)
                }
                required
                value={endTime}
                onChange={(e) => setEndTime(e.currentTarget.value)}
              />
            </Grid.Col>
          </Grid>

          {(facility.bookedSlots || []).some(
            (s) => s.bookingDate === bookingDate,
          ) && (
              <div className="rounded-md border border-amber-200 bg-amber-50/70 p-2.5">
                <Text size="xs" fw={700} c="orange.9" mb={4}>
                  Already Booked on {bookingDate}:
                </Text>
                <Group gap={6} wrap="wrap">
                  {(facility.bookedSlots || [])
                    .filter((s) => s.bookingDate === bookingDate)
                    .map((s) => (
                      <Badge key={s.id} size="xs" color="orange" variant="light">
                        {s.startTime} – {s.endTime}
                        {s.bookedBy ? ` • ${s.bookedBy}` : ''}
                      </Badge>
                    ))}
                </Group>
              </div>
            )}

          <TextInput
            label="Who is Booking"
            placeholder="e.g. Choir Team, Youth Ministry, John Doe"
            required
            value={purpose}
            onChange={(e) => setPurpose(e.currentTarget.value)}
          />

          <Textarea
            label="Purpose of Booking"
            placeholder="e.g. Choir Practice, Wedding Reception, Youth Meeting..."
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

