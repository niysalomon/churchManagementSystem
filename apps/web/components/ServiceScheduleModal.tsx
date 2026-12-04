'use client';

import {
  ActionIcon,
  Autocomplete,
  Button,
  Card,
  Divider,
  Grid,
  Group,
  Modal,
  Stack,
  Text,
  TextInput,
  Textarea,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconPlus, IconSparkles, IconTrash } from '@tabler/icons-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import React, { useEffect, useState } from 'react';
import { apiFetch } from '@/services/api';
import { ChurchService } from '@/types';

export interface TaskDraft {
  taskName: string;
  assignedTo: string;
  startTime: string;
  endTime: string;
  notes: string;
}

interface ServiceScheduleModalProps {
  opened: boolean;
  onClose: () => void;
  editingService?: ChurchService | null;
}

const DEFAULT_SUNDAY_TASKS: TaskDraft[] = [
  {
    taskName: 'Opening Prayer & Processional',
    assignedTo: '',
    startTime: '07:30',
    endTime: '07:45',
    notes: 'Liturgist',
  },
  {
    taskName: 'Praise & Choir Worship',
    assignedTo: '',
    startTime: '07:45',
    endTime: '08:15',
    notes: 'Parish Choir',
  },
  {
    taskName: 'Scripture Readings & Intercession',
    assignedTo: '',
    startTime: '08:15',
    endTime: '08:35',
    notes: 'Lay Readers',
  },
  {
    taskName: 'Sermon / Preaching',
    assignedTo: '',
    startTime: '08:35',
    endTime: '09:10',
    notes: 'Main Word',
  },
  {
    taskName: 'Offertory, Notices & Benediction',
    assignedTo: '',
    startTime: '09:10',
    endTime: '09:30',
    notes: 'Ushers & Vicar',
  },
];

export function ServiceScheduleModal({
  opened,
  onClose,
  editingService,
}: ServiceScheduleModalProps) {
  const queryClient = useQueryClient();

  const [title, setTitle] = useState('');
  const [serviceDate, setServiceDate] = useState('');
  const [startTime, setStartTime] = useState('07:30');
  const [endTime, setEndTime] = useState('09:30');
  const [location, setLocation] = useState('Main Sanctuary, EAR Remera');
  const [description, setDescription] = useState('');
  const [tasks, setTasks] = useState<TaskDraft[]>([
    { taskName: '', assignedTo: '', startTime: '07:30', endTime: '08:00', notes: '' },
  ]);

  useEffect(() => {
    if (!opened) return;
    if (editingService) {
      setTitle(editingService.title);
      setServiceDate(String(editingService.serviceDate).slice(0, 10));
      setStartTime(editingService.startTime);
      setEndTime(editingService.endTime);
      setLocation(editingService.location);
      setDescription(editingService.description || '');
      setTasks(
        editingService.tasks && editingService.tasks.length > 0
          ? editingService.tasks.map((t) => ({
            taskName: t.taskName,
            assignedTo: t.assignedTo,
            startTime: t.startTime || '',
            endTime: t.endTime || '',
            notes: t.notes || '',
          }))
          : [{ taskName: '', assignedTo: '', startTime: '', endTime: '', notes: '' }],
      );
    } else {
      setTitle('');
      setServiceDate(new Date().toISOString().slice(0, 10));
      setStartTime('07:30');
      setEndTime('09:30');
      setLocation('Main Sanctuary, EAR Remera');
      setDescription('');
      setTasks([
        {
          taskName: '',
          assignedTo: '',
          startTime: '07:30',
          endTime: '08:00',
          notes: '',
        },
      ]);
    }
  }, [opened, editingService]);

  const addTaskRow = () => {
    const lastTask = tasks[tasks.length - 1];
    setTasks([
      ...tasks,
      {
        taskName: '',
        assignedTo: '',
        startTime: lastTask?.endTime || startTime,
        endTime: endTime,
        notes: '',
      },
    ]);
  };

  const removeTaskRow = (index: number) => {
    setTasks(tasks.filter((_, i) => i !== index));
  };

  const updateTaskRow = (
    index: number,
    field: keyof TaskDraft,
    value: string,
  ) => {
    setTasks(
      tasks.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    );
  };

  const saveMutation = useMutation({
    mutationFn: () => {
      const cleanedTasks = tasks
        .filter((t) => t.taskName.trim() && t.assignedTo.trim())
        .map((t, index) => ({
          taskName: t.taskName.trim(),
          assignedTo: t.assignedTo.trim(),
          startTime: t.startTime.trim() || null,
          endTime: t.endTime.trim() || null,
          notes: t.notes.trim() || null,
          sortOrder: index,
        }));

      const payload = {
        title,
        serviceDate,
        startTime,
        endTime,
        location,
        description: description.trim() || null,
        tasks: cleanedTasks,
      };

      return editingService
        ? apiFetch(`/church-services/${editingService.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        })
        : apiFetch('/church-services', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
    },
    onSuccess: () => {
      notifications.show({
        title: editingService ? 'Service Updated' : 'Service Scheduled',
        message: 'Church service schedule and assigned tasks saved.',
        color: 'green',
      });
      queryClient.invalidateQueries({ queryKey: ['church-services'] });
      onClose();
    },
    onError: (err) => {
      notifications.show({
        title: 'Save Failed',
        message: err instanceof Error ? err.message : 'Unable to save schedule',
        color: 'red',
      });
    },
  });

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      size="xl"
      title={
        editingService
          ? 'Edit Church Service Schedule'
          : 'Schedule Church Service & Assign Tasks'
      }
    >
      <Stack gap="md">
        <Grid>
          <Grid.Col span={{ base: 12, sm: 7 }}>
            <Autocomplete
              label="Service Title"
              placeholder="e.g. 1st Sunday Service (Kinyarwanda)"
              required
              data={[
                '1st Sunday Service (Kinyarwanda)',
                '2nd Sunday Service (English)',
                'Midweek Prayer & Bible Study',
                'Youth Fellowship Service',
                'Parish Revival & Thanksgiving Service',
              ]}
              value={title}
              onChange={setTitle}
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 5 }}>
            <TextInput
              label="Service Date"
              type="date"
              required
              value={serviceDate}
              onChange={(e) => setServiceDate(e.currentTarget.value)}
            />
          </Grid.Col>
        </Grid>

        <Grid>
          <Grid.Col span={{ base: 6, sm: 3 }}>
            <TextInput
              label="Starting Time"
              type="time"
              required
              value={startTime}
              onChange={(e) => setStartTime(e.currentTarget.value)}
            />
          </Grid.Col>
          <Grid.Col span={{ base: 6, sm: 3 }}>
            <TextInput
              label="Ending Time"
              type="time"
              required
              value={endTime}
              onChange={(e) => setEndTime(e.currentTarget.value)}
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <TextInput
              label="Venue / Location"
              required
              value={location}
              onChange={(e) => setLocation(e.currentTarget.value)}
            />
          </Grid.Col>
        </Grid>

        <Textarea
          label="Theme / Scripture Reading / Notes (Optional)"
          rows={2}
          placeholder="e.g. Theme: Walking in the Light (1 John 1:7)"
          value={description}
          onChange={(e) => setDescription(e.currentTarget.value)}
        />

        <Divider
          label="Dynamic Task Assignments"
          labelPosition="left"
        />

        <Group justify="space-between" wrap="wrap">
          <Text size="xs" c="dimmed">
            Add each activity from starting to ending time and assign a leader or member.
          </Text>
          <Group gap="xs">
            <Button
              size="xs"
              variant="subtle"
              leftSection={<IconSparkles size={14} />}
              onClick={() => setTasks(DEFAULT_SUNDAY_TASKS)}
            >
              Load Sunday Template
            </Button>
            <Button
              size="xs"
              variant="light"
              leftSection={<IconPlus size={14} />}
              onClick={addTaskRow}
            >
              Add Task
            </Button>
          </Group>
        </Group>

        <Stack gap="xs">
          {tasks.map((task, idx) => (
            <Card key={idx} withBorder padding="sm" radius="md" bg="slate.0">
              <Grid align="flex-end" gutter="xs">
                <Grid.Col span={{ base: 12, sm: 4 }}>
                  <TextInput
                    label={`Task #${idx + 1}`}
                    placeholder="e.g. Choir Worship / Sermon"
                    required
                    value={task.taskName}
                    onChange={(e) =>
                      updateTaskRow(idx, 'taskName', e.currentTarget.value)
                    }
                  />
                </Grid.Col>
                <Grid.Col span={{ base: 12, sm: 3 }}>
                  <TextInput
                    label="Assigned To"
                    placeholder="Type name, choir, or team"
                    required
                    value={task.assignedTo}
                    onChange={(e) =>
                      updateTaskRow(idx, 'assignedTo', e.currentTarget.value)
                    }
                  />
                </Grid.Col>
                <Grid.Col span={{ base: 5, sm: 2 }}>
                  <TextInput
                    label="From"
                    type="time"
                    value={task.startTime}
                    onChange={(e) =>
                      updateTaskRow(idx, 'startTime', e.currentTarget.value)
                    }
                  />
                </Grid.Col>
                <Grid.Col span={{ base: 5, sm: 2 }}>
                  <TextInput
                    label="To"
                    type="time"
                    value={task.endTime}
                    onChange={(e) =>
                      updateTaskRow(idx, 'endTime', e.currentTarget.value)
                    }
                  />
                </Grid.Col>
                <Grid.Col span={{ base: 2, sm: 1 }}>
                  <ActionIcon
                    color="red"
                    variant="subtle"
                    size="lg"
                    disabled={tasks.length === 1}
                    onClick={() => removeTaskRow(idx)}
                    title="Remove Task"
                  >
                    <IconTrash size={16} />
                  </ActionIcon>
                </Grid.Col>
                <Grid.Col span={12}>
                  <TextInput
                    placeholder="Task notes / instructions (optional)"
                    size="xs"
                    value={task.notes}
                    onChange={(e) =>
                      updateTaskRow(idx, 'notes', e.currentTarget.value)
                    }
                  />
                </Grid.Col>
              </Grid>
            </Card>
          ))}
        </Stack>

        <Divider />
        <Group justify="flex-end">
          <Button variant="subtle" onClick={onClose}>
            Cancel
          </Button>
          <Button
            loading={saveMutation.isPending}
            disabled={!title.trim() || !serviceDate || !startTime || !endTime || !location.trim()}
            onClick={() => saveMutation.mutate()}
          >
            {editingService ? 'Update Service Schedule' : 'Save Service Schedule'}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}

