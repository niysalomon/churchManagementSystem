'use client';

import { Badge, Button, Card, Group, Stack, Text, Title } from '@mantine/core';
import {
  IconCalendarPlus,
  IconClock,
  IconMapPin,
  IconUsers,
} from '@tabler/icons-react';
import React from 'react';
import { ChurchFacility } from '@/types';

interface FacilityCardProps {
  facility: ChurchFacility;
  onBook: (facility: ChurchFacility) => void;
}

function formatTime12h(time: string): string {
  const match = /^(\d{2}):(\d{2})$/.exec(time);
  if (!match) return time;
  const h = parseInt(match[1], 10);
  const m = match[2];
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${m} ${suffix}`;
}

function formatSmartDate(dateStr: string): string {
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const tmr = new Date(now);
  tmr.setDate(tmr.getDate() + 1);
  const tomorrow = `${tmr.getFullYear()}-${String(tmr.getMonth() + 1).padStart(2, '0')}-${String(tmr.getDate()).padStart(2, '0')}`;

  if (dateStr === today) return 'Today';
  if (dateStr === tomorrow) return 'Tomorrow';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function FacilityCard({ facility, onBook }: FacilityCardProps) {
  const bookedSlots = facility.bookedSlots || [];
  const visibleSlots = bookedSlots.slice(0, 3);
  const extraCount = Math.max(0, bookedSlots.length - visibleSlots.length);

  return (
    <Card
      withBorder
      padding={0}
      radius="md"
      h="100%"
      className="flex flex-col overflow-hidden transition-shadow hover:shadow-md"
    >
      {facility.photoUrl && (
        <div className="h-44 w-full overflow-hidden bg-slate-200">
          <img
            src={facility.photoUrl}
            alt={facility.name}
            className="h-full w-full object-cover"
          />
        </div>
      )}
      <Stack gap="xs" p="lg" className="flex-1">
        <Group justify="space-between" align="flex-start" gap="xs">
          <Title order={4} className="text-[#15294b]">
            {facility.name}
          </Title>
          <Badge color="green" variant="light">
            Available
          </Badge>
        </Group>

        <Group gap="md">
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

        {facility.description && (
          <Text size="sm" c="dimmed" lineClamp={3}>
            {facility.description}
          </Text>
        )}

        {bookedSlots.length > 0 && (
          <div className="rounded-md border border-amber-200 bg-amber-50/60 p-2.5">
            <Group gap={5} mb={6}>
              <IconClock size={13} className="text-amber-700" />
              <Text size="xs" fw={700} c="orange.9">
                Booked Times ({bookedSlots.length})
              </Text>
            </Group>
            <Group gap={6} wrap="wrap">
              {visibleSlots.map((slot) => (
                <Badge
                  key={slot.id}
                  size="xs"
                  color="orange"
                  variant="light"
                  className="normal-case"
                >
                  {formatSmartDate(slot.bookingDate)} •{' '}
                  {formatTime12h(slot.startTime)} –{' '}
                  {formatTime12h(slot.endTime)}
                  {slot.bookedBy ? ` • ${slot.bookedBy}` : ''}
                </Badge>
              ))}
              {extraCount > 0 && (
                <Badge size="xs" color="gray" variant="light">
                  +{extraCount} more
                </Badge>
              )}
            </Group>
          </div>
        )}

        <Button
          mt="auto"
          color="indigo"
          leftSection={<IconCalendarPlus size={16} />}
          onClick={() => onBook(facility)}
        >
          Book Facility
        </Button>
      </Stack>
    </Card>
  );
}

