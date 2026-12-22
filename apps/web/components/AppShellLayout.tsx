'use client';

import {
  ActionIcon,
  AppShell,
  Avatar,
  Badge,
  Burger,
  Button,
  Divider,
  Group,
  Indicator,
  Menu,
  NavLink,
  Stack,
  Text,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconAward,
  IconBell,
  IconBuilding,
  IconBuildingChurch,
  IconCalendarEvent,
  IconClipboardCheck,
  IconClipboardList,
  IconDashboard,
  IconHomeHeart,
  IconLogout,
  IconPhoto,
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
import {
  AttendanceGroupSummary,
  ChristianCertificate,
  DashboardStats,
  FacilityBooking,
  UserRole,
} from '@/types';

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

  const { data: adminStats } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => apiFetch<DashboardStats>('/dashboard/stats'),
    enabled: Boolean(user && isAdmin),
    refetchInterval: 30000,
  });

  const { data: pendingCerts = [] } = useQuery({
    queryKey: ['pending-certificates'],
    queryFn: () => apiFetch<ChristianCertificate[]>('/certificates/pending'),
    enabled: Boolean(user && isAdmin),
    refetchInterval: 30000,
  });

  const { data: pendingBookings = [] } = useQuery({
    queryKey: ['admin-facility-bookings', 'PENDING'],
    queryFn: () =>
      apiFetch<FacilityBooking[]>('/facilities/bookings/all?status=PENDING'),
    enabled: Boolean(user && isAdmin),
    refetchInterval: 30000,
  });

  const pendingRegistrationsCount = adminStats?.pendingRegistrations ?? 0;
  const pendingCertificatesCount = pendingCerts.length;
  const pendingBookingsCount = pendingBookings.length;
  const totalPendingApprovals =
    pendingRegistrationsCount + pendingCertificatesCount + pendingBookingsCount;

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

  const isItUser = user.otherRole?.trim().toUpperCase() === 'IT';

  const christianLinks = [{ href: '../', label: 'Home', icon: IconBuildingChurch },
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
  ...(isItUser
    ? [{ href: '/gallery', label: 'Gallery', icon: IconPhoto }]
    : []),
  { href: '/profile', label: 'My Profile', icon: IconUser },
  ];

  const adminLinks = [
    { href: '../', label: 'Home', icon: IconBuildingChurch },
    { href: '/admin', label: 'Admin Dashboard', icon: IconDashboard },
    { href: '/admin/christians', label: 'Christians', icon: IconUsers },
     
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
    ...(isItUser
      ? [{ href: '/gallery', label: 'Gallery', icon: IconPhoto }]
      : []),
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
            {isAdmin && (
              <Menu shadow="md" width={290} position="bottom-end">
                <Menu.Target>
                  <Indicator
                    label={totalPendingApprovals}
                    size={18}
                    color="red"
                    disabled={totalPendingApprovals === 0}
                    offset={4}
                  >
                    <ActionIcon
                      variant="subtle"
                      color={totalPendingApprovals > 0 ? 'indigo' : 'gray'}
                      size="lg"
                      aria-label="Admin pending approvals"
                      title="Pending Approvals"
                    >
                      <IconBell size={20} />
                    </ActionIcon>
                  </Indicator>
                </Menu.Target>

                <Menu.Dropdown>
                  <Menu.Label>
                    Pending Approvals ({totalPendingApprovals})
                  </Menu.Label>
                  <Divider mb={4} />
                  {totalPendingApprovals === 0 ? (
                    <Text size="xs" c="dimmed" px="sm" py="xs">
                      All caught up — no actions pending approval.
                    </Text>
                  ) : (
                    <>
                      <Menu.Item
                        component={Link}
                        href="/admin/christians"
                        leftSection={<IconUsers size={16} />}
                        rightSection={
                          <Badge
                            size="xs"
                            color={pendingRegistrationsCount > 0 ? 'yellow' : 'gray'}
                            variant="light"
                          >
                            {pendingRegistrationsCount}
                          </Badge>
                        }
                      >
                        Christian Registrations
                      </Menu.Item>
                      <Menu.Item
                        component={Link}
                        href="/admin"
                        leftSection={<IconAward size={16} />}
                        rightSection={
                          <Badge
                            size="xs"
                            color={pendingCertificatesCount > 0 ? 'indigo' : 'gray'}
                            variant="light"
                          >
                            {pendingCertificatesCount}
                          </Badge>
                        }
                      >
                        Certificate Applications
                      </Menu.Item>
                      <Menu.Item
                        component={Link}
                        href="/admin/facilities"
                        leftSection={<IconBuilding size={16} />}
                        rightSection={
                          <Badge
                            size="xs"
                            color={pendingBookingsCount > 0 ? 'orange' : 'gray'}
                            variant="light"
                          >
                            {pendingBookingsCount}
                          </Badge>
                        }
                      >
                        Facility Bookings
                      </Menu.Item>
                    </>
                  )}
                </Menu.Dropdown>
              </Menu>
            )}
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

