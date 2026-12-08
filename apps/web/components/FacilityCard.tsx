'use client';

import { Badge, Button, Card, Group, Stack, Text, Title } from '@mantine/core';
import { IconCalendarPlus, IconMapPin, IconUsers } from '@tabler/icons-react';
import React from 'react';
import { ChurchFacility } from '@/types';

interface FacilityCardProps {
  facility: ChurchFacility;
  onBook: (facility: ChurchFacility) => void;
}

export function FacilityCard({ facility, onBook }: FacilityCardProps) {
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

