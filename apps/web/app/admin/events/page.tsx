'use client';

import {
  ActionIcon,
  Alert,
  Autocomplete,
  Badge,
  Button,
  Card,
  Divider,
  Grid,
  Group,
  Modal,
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
  IconCalendarEvent,
  IconEdit,
  IconEye,
  IconEyeOff,
  IconInfoCircle,
  IconMapPin,
  IconPhoto,
  IconPlus,
  IconTrash,
} from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import React, { useState } from 'react';
import { AppShellLayout } from '@/components/AppShellLayout';
import { EventPhotoField } from '@/components/EventPhotoField';
import { apiFetch } from '@/services/api';
import { UpcomingEvent } from '@/types';

const CATEGORY_SUGGESTIONS = [
  'Parish Worship',
  'Music & Carols',
  'Discipleship',
  'Youth Ministry',
  'Leadership',
  'Community Outreach',
  'Conference',
  'Prayer & Fasting',
];

function formatTimeLabel(time: string | null) {
  if (!time) return '';
  const match = /^(\d{2}):(\d{2})$/.exec(time);
  if (!match) return time;
  const h = parseInt(match[1], 10);
  const m = match[2];
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${m} ${suffix}`;
}

export default function AdminUpcomingEventsPage() {
  const queryClient = useQueryClient();
  const [modalOpened, setModalOpened] = useState(false);
  const [editingEvent, setEditingEvent] = useState<UpcomingEvent | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UpcomingEvent | null>(null);

  const [formState, setFormState] = useState({
    title: '',
    category: 'Parish Worship',
    eventDate: '',
    startTime: '',
    endTime: '',
    venue: '',
    description: '',
    photoUrl: null as string | null,
    isPublished: true,
  });

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['admin-upcoming-events'],
    queryFn: () => apiFetch<UpcomingEvent[]>('/upcoming-events/admin/all'),
  });

  const publishedCount = events.filter((e) => e.isPublished).length;

  const openCreateModal = () => {
    setEditingEvent(null);
    setFormState({
      title: '',
      category: 'Parish Worship',
      eventDate: '',
      startTime: '',
      endTime: '',
      venue: '',
      description: '',
      photoUrl: null,
      isPublished: true,
    });
    setModalOpened(true);
  };

  const openEditModal = (ev: UpcomingEvent) => {
    setEditingEvent(ev);
    setFormState({
      title: ev.title,
      category: ev.category || 'Parish Event',
      eventDate: String(ev.eventDate).slice(0, 10),
      startTime: ev.startTime || '',
      endTime: ev.endTime || '',
      venue: ev.venue,
      description: ev.description || '',
      photoUrl: ev.photoUrl || null,
      isPublished: Boolean(ev.isPublished),
    });
    setModalOpened(true);
  };

  const saveMutation = useMutation({
    mutationFn: () => {
      if (!formState.title.trim()) {
        throw new Error('Event title is required');
      }
      if (!formState.eventDate) {
        throw new Error('Event date is required');
      }
      if (!formState.venue.trim()) {
        throw new Error('Venue is required');
      }
      if (
        formState.startTime &&
        formState.endTime &&
        formState.startTime >= formState.endTime
      ) {
        throw new Error('Ending time must be later than starting time');
      }

      const payload = {
        title: formState.title.trim(),
        category: formState.category.trim() || 'Parish Event',
        eventDate: formState.eventDate,
        startTime: formState.startTime.trim() || null,
        endTime: formState.endTime.trim() || null,
        venue: formState.venue.trim(),
        description: formState.description.trim() || null,
        photoUrl: formState.photoUrl || null,
        isPublished: formState.isPublished,
      };

      if (editingEvent) {
        return apiFetch<UpcomingEvent>(`/upcoming-events/${editingEvent.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      }

      return apiFetch<UpcomingEvent>('/upcoming-events', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    },
    onSuccess: () => {
      notifications.show({
        title: editingEvent ? 'Event Updated' : 'Event Added',
        message: editingEvent
          ? 'Upcoming event updated successfully.'
          : 'New upcoming event added successfully.',
        color: 'green',
      });
      queryClient.invalidateQueries({ queryKey: ['admin-upcoming-events'] });
      queryClient.invalidateQueries({ queryKey: ['public-upcoming-events'] });
      setModalOpened(false);
    },
    onError: (err) => {
      notifications.show({
        title: 'Save Failed',
        message: err instanceof Error ? err.message : 'Unable to save event',
        color: 'red',
      });
    },
  });

  const togglePublishMutation = useMutation({
    mutationFn: ({ id, isPublished }: { id: string; isPublished: boolean }) =>
      apiFetch(`/upcoming-events/${id}/publish`, {
        method: 'PATCH',
        body: JSON.stringify({ isPublished }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-upcoming-events'] });
      queryClient.invalidateQueries({ queryKey: ['public-upcoming-events'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/upcoming-events/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      notifications.show({
        title: 'Event Deleted',
        message: 'Upcoming event removed.',
        color: 'orange',
      });
      queryClient.invalidateQueries({ queryKey: ['admin-upcoming-events'] });
      queryClient.invalidateQueries({ queryKey: ['public-upcoming-events'] });
      setDeleteTarget(null);
    },
    onError: (err) => {
      notifications.show({
        title: 'Delete Failed',
        message: err instanceof Error ? err.message : 'Unable to delete event',
        color: 'red',
      });
    },
  });

  return (
    <AppShellLayout requireAdmin>
      <Stack gap="lg">
        <Group justify="space-between" align="flex-end" wrap="wrap">
          <div>
            <Title order={2}>Upcoming Events Management</Title>
            <Text size="sm" c="dimmed">
              Create, update, and publish parish upcoming events with optional
              photos for the public homepage.
            </Text>
          </div>
          <Button
            leftSection={<IconPlus size={16} />}
            color="indigo"
            onClick={openCreateModal}
          >
            Add Upcoming Event
          </Button>
        </Group>

        <Alert
          icon={<IconInfoCircle size={18} />}
          color={publishedCount > 5 ? 'indigo' : 'teal'}
          variant="light"
        >
          <Group justify="space-between" wrap="wrap" gap="xs">
            <Text size="sm">
              {publishedCount > 5
                ? `${publishedCount} published events are active. Because there are more than 5 events, the homepage automatically displays them as interactive slides.`
                : `${publishedCount} published event${publishedCount === 1 ? '' : 's'} active. When more than 5 events are published, the homepage automatically switches to slide mode.`}
            </Text>
            <Badge color={publishedCount > 5 ? 'indigo' : 'teal'} variant="filled">
              {publishedCount > 5 ? 'Homepage: Slides Mode' : 'Homepage: Grid Mode'}
            </Badge>
          </Group>
        </Alert>

        <Card withBorder padding="lg" radius="md">
          {isLoading ? (
            <Text c="dimmed" size="sm">
              Loading upcoming events...
            </Text>
          ) : events.length === 0 ? (
            <Stack align="center" py="xl" gap="sm">
              <IconCalendarEvent size={36} className="text-slate-400" />
              <Text c="dimmed" size="sm">
                No upcoming events created yet. Add your first parish event!
              </Text>
              <Button variant="light" onClick={openCreateModal}>
                Add Upcoming Event
              </Button>
            </Stack>
          ) : (
            <Table.ScrollContainer minWidth={780}>
              <Table striped highlightOnHover verticalSpacing="sm">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Photo</Table.Th>
                    <Table.Th>Event</Table.Th>
                    <Table.Th>Date & Time</Table.Th>
                    <Table.Th>Venue</Table.Th>
                    <Table.Th>Status</Table.Th>
                    <Table.Th ta="right">Actions</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {events.map((ev) => {
                    const startLabel = formatTimeLabel(ev.startTime);
                    const endLabel = formatTimeLabel(ev.endTime);
                    const timeRange = startLabel
                      ? endLabel
                        ? `${startLabel} – ${endLabel}`
                        : startLabel
                      : 'Time TBA';
                    return (
                      <Table.Tr key={ev.id}>
                        <Table.Td>
                          {ev.photoUrl ? (
                            <img
                              src={ev.photoUrl}
                              alt={ev.title}
                              className="h-12 w-20 rounded-md border border-slate-200 object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-20 items-center justify-center rounded-md border border-dashed border-slate-300 bg-slate-50 text-slate-400">
                              <IconPhoto size={18} />
                            </div>
                          )}
                        </Table.Td>
                        <Table.Td>
                          <Stack gap={2}>
                            <Group gap="xs">
                              <Text fw={600} size="sm">
                                {ev.title}
                              </Text>
                            </Group>
                            <Badge size="xs" variant="light" color="indigo" w="fit-content">
                              {ev.category}
                            </Badge>
                            {ev.description && (
                              <Text size="xs" c="dimmed" lineClamp={1} maw={300}>
                                {ev.description}
                              </Text>
                            )}
                          </Stack>
                        </Table.Td>
                        <Table.Td>
                          <Text size="sm" fw={500}>
                            {new Date(ev.eventDate).toLocaleDateString(undefined, {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </Text>
                          <Text size="xs" c="dimmed">
                            {timeRange}
                          </Text>
                        </Table.Td>
                        <Table.Td>
                          <Group gap={4} wrap="nowrap">
                            <IconMapPin size={14} className="shrink-0 text-slate-400" />
                            <Text size="sm">{ev.venue}</Text>
                          </Group>
                        </Table.Td>
                        <Table.Td>
                          <Badge
                            color={ev.isPublished ? 'green' : 'gray'}
                            variant="light"
                          >
                            {ev.isPublished ? 'Published' : 'Hidden'}
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          <Group justify="flex-end" gap="xs" wrap="nowrap">
                            <ActionIcon
                              variant="subtle"
                              color={ev.isPublished ? 'gray' : 'green'}
                              title={
                                ev.isPublished
                                  ? 'Hide from Homepage'
                                  : 'Publish to Homepage'
                              }
                              onClick={() =>
                                togglePublishMutation.mutate({
                                  id: ev.id,
                                  isPublished: !ev.isPublished,
                                })
                              }
                            >
                              {ev.isPublished ? (
                                <IconEyeOff size={16} />
                              ) : (
                                <IconEye size={16} />
                              )}
                            </ActionIcon>
                            <ActionIcon
                              variant="subtle"
                              color="indigo"
                              title="Edit Event"
                              onClick={() => openEditModal(ev)}
                            >
                              <IconEdit size={16} />
                            </ActionIcon>
                            <ActionIcon
                              variant="subtle"
                              color="red"
                              title="Delete Event"
                              onClick={() => setDeleteTarget(ev)}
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

        <Modal
          opened={modalOpened}
          onClose={() => setModalOpened(false)}
          title={editingEvent ? 'Edit Upcoming Event' : 'Add Upcoming Event'}
          size="lg"
        >
          <Stack gap="md">
            <TextInput
              label="Event Title"
              placeholder="e.g. Parish Thanksgiving & Harvest Sunday"
              required
              value={formState.title}
              onChange={(e) =>
                setFormState({ ...formState, title: e.currentTarget.value })
              }
            />

            <Grid>
              <Grid.Col span={{ base: 12, sm: 6 }}>
                <Autocomplete
                  label="Category"
                  placeholder="Select or type category"
                  data={CATEGORY_SUGGESTIONS}
                  value={formState.category}
                  onChange={(val) =>
                    setFormState({ ...formState, category: val })
                  }
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, sm: 6 }}>
                <TextInput
                  label="Event Date"
                  type="date"
                  required
                  value={formState.eventDate}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      eventDate: e.currentTarget.value,
                    })
                  }
                />
              </Grid.Col>
            </Grid>

            <Grid>
              <Grid.Col span={{ base: 12, sm: 4 }}>
                <TextInput
                  label="Start Time (Optional)"
                  type="time"
                  value={formState.startTime}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      startTime: e.currentTarget.value,
                    })
                  }
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, sm: 4 }}>
                <TextInput
                  label="End Time (Optional)"
                  type="time"
                  value={formState.endTime}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      endTime: e.currentTarget.value,
                    })
                  }
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, sm: 4 }}>
                <TextInput
                  label="Venue"
                  placeholder="e.g. Main Sanctuary"
                  required
                  value={formState.venue}
                  onChange={(e) =>
                    setFormState({ ...formState, venue: e.currentTarget.value })
                  }
                />
              </Grid.Col>
            </Grid>

            <Textarea
              label="Description (Optional)"
              placeholder="Brief summary of the event, guest speakers, or instructions..."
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
              value={formState.photoUrl}
              onChange={(photoUrl) =>
                setFormState({ ...formState, photoUrl })
              }
            />

            <Switch
              label="Publish on public homepage"
              checked={formState.isPublished}
              onChange={(e) =>
                setFormState({
                  ...formState,
                  isPublished: e.currentTarget.checked,
                })
              }
            />

            <Divider />

            <Group justify="flex-end">
              <Button variant="subtle" onClick={() => setModalOpened(false)}>
                Cancel
              </Button>
              <Button
                color="indigo"
                loading={saveMutation.isPending}
                onClick={() => saveMutation.mutate()}
              >
                {editingEvent ? 'Save Changes' : 'Create Event'}
              </Button>
            </Group>
          </Stack>
        </Modal>

        <Modal
          opened={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          title="Delete Upcoming Event"
          size="sm"
        >
          <Stack gap="md">
            <Text size="sm">
              Are you sure you want to remove{' '}
              <strong>{deleteTarget?.title}</strong>? This action cannot be
              undone.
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

