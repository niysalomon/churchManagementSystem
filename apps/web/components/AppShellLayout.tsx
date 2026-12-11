'use client';

import {
  AppShell,
  Avatar,
  Badge,
  Burger,
  Button,
  Group,
  NavLink,
  Stack,
  Text,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconAward,
  IconBuilding,
  IconBuildingChurch,
  IconCalendarEvent,
  IconClipboardCheck,
  IconClipboardList,
  IconDashboard,
  IconHomeHeart,
  IconLogout,
  IconSettings,
  IconSpeakerphone,
  IconUser,
  IconUserPlus,
  IconUsers,
} from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { apiFetch } from '@/services/api';
import { AttendanceGroupSummary, UserRole } from '@/types';

export function AppShellLayout({
  children,
  requireAdmin = false,
}: {
  children: React.ReactNode;
  requireAdmin?: boolean;
}) {
  const [opened, { toggle, close }] = useDisclosure();
  const { user, loading, isAdmin, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const { data: myGroups = [] } = useQuery({
    queryKey: ['my-attendance-groups', user?.id],
    queryFn: () => apiFetch<AttendanceGroupSummary[]>('/attendance/groups/my'),
    enabled: Boolean(user),
  });

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    } else if (!loading && requireAdmin && user?.role !== UserRole.ADMIN) {
      router.replace('/dashboard');
    }
  }, [loading, user, requireAdmin, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Text c="dimmed">Loading your workspace...</Text>
      </div>
    );
  }

  const christianLinks = [
    { href: '/dashboard', label: 'My Dashboard', icon: IconDashboard },
    {
      href: '/my-attendance',
      label: 'My Attendance',
      icon: IconClipboardList,
    },
    ...(myGroups.length > 0 || isAdmin
      ? [
          {
            href: '/attendance',
            label: 'Group Attendance',
            icon: IconClipboardCheck,
          },
        ]
      : []),
    { href: '/facilities', label: 'Book Facility', icon: IconBuilding },
    { href: '/profile', label: 'My Profile', icon: IconUser },
  ];

  const adminLinks = [
    { href: '/admin', label: 'Admin Dashboard', icon: IconDashboard },
    { href: '/admin/christians', label: 'Christians', icon: IconUsers },
    {
      href: '/admin/christians/register',
      label: 'Register Christian',
      icon: IconUserPlus,
    },
    { href: '/admin/homecells', label: 'Homecells', icon: IconHomeHeart },
    {
      href: '/admin/attendance',
      label: 'Groups & Attendance',
      icon: IconClipboardCheck,
    },
    {
      href: '/admin/schedules',
      label: 'Schedules & Visits',
      icon: IconCalendarEvent,
    },
    {
      href: '/admin/events',
      label: 'Upcoming Events',
      icon: IconSpeakerphone,
    },
    {
      href: '/admin/facilities',
      label: 'Facilities & Bookings',
      icon: IconBuilding,
    },
    { href: '/admin/settings', label: 'Church Settings', icon: IconSettings },
  ];

  return (
    <AppShell
      header={{ height: 64 }}
      navbar={{
        width: 260,
        breakpoint: 'sm',
        collapsed: { mobile: !opened },
      }}
      padding="md"
    >
      <AppShell.Header className="no-print border-b border-slate-200 bg-white">
        <Group h="100%" px="md" justify="space-between">
          <Group>
            <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
            <Group gap="xs">
              <IconBuildingChurch size={26} className="text-indigo-700" />
              <div>
                <Text fw={700} size="sm" lh={1.2}>
                  EAR Remera Parish
                </Text>
                <Text size="xs" c="dimmed" lh={1.1}>
                  Anglican Church of Rwanda
                </Text>
              </div>
            </Group>
          </Group>

          <Group gap="sm">
            <Badge
              variant="light"
              color={isAdmin ? 'indigo' : 'teal'}
              visibleFrom="xs"
            >
              {isAdmin ? 'Administrator' : 'Christian'}
            </Badge>
            <Group gap="xs" visibleFrom="sm">
              <Avatar
                src={user.profilePictureUrl || undefined}
                color="indigo"
                radius="xl"
                size="sm"
              >
                {user.firstName[0]}
                {user.lastName[0]}
              </Avatar>
              <Text size="sm" fw={500}>
                {user.firstName} {user.lastName}
              </Text>
            </Group>
            <Button
              variant="subtle"
              color="red"
              size="xs"
              leftSection={<IconLogout size={16} />}
              onClick={logout}
            >
              Logout
            </Button>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="md" className="no-print bg-white">
        <Stack justify="space-between" h="100%">
          <Stack gap="xs">
            <Text size="xs" fw={700} tt="uppercase" c="dimmed" px="xs">
              Personal
            </Text>
            {christianLinks.map((link) => (
              <NavLink
                key={link.href}
                component={Link}
                href={link.href}
                label={link.label}
                leftSection={<link.icon size={18} />}
                active={pathname === link.href}
                onClick={close}
              />
            ))}

            {isAdmin && user.certificates && user.certificates.length > 0 && (
              <NavLink
                component={Link}
                href={`/certificates/${user.certificates[0].id}`}
                label="My Certificate"
                leftSection={<IconAward size={18} />}
                active={pathname.startsWith('/certificates')}
                onClick={close}
              />
            )}

            {isAdmin && (
              <>
                <Text
                  size="xs"
                  fw={700}
                  tt="uppercase"
                  c="dimmed"
                  px="xs"
                  mt="md"
                >
                  Administration
                </Text>
                {adminLinks.map((link) => (
                  <NavLink
                    key={link.href}
                    component={Link}
                    href={link.href}
                    label={link.label}
                    leftSection={<link.icon size={18} />}
                    active={
                      link.href === '/admin'
                        ? pathname === '/admin'
                        : pathname.startsWith(link.href)
                    }
                    onClick={close}
                  />
                ))}
              </>
            )}
          </Stack>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <Text size="xs" fw={600}>
              Reg No: {user.registrationNumber}
            </Text>
            <Text size="xs" c="dimmed" truncate>
              {user.phoneNumber}
            </Text>
          </div>
        </Stack>
      </AppShell.Navbar>

      <AppShell.Main className="bg-slate-50">{children}</AppShell.Main>
    </AppShell>
  );
}

