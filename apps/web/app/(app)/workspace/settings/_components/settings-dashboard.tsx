'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Bell,
  BookOpen,
  Code2,
  Database,
  Globe,
  KeyRound,
  Monitor,
  Plus,
  Radio,
  RotateCcw,
  ShieldCheck,
  Trash2,
  User,
  Users,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  cn,
} from '@pathixo/ui';
import { ConfirmDialog } from '../../../_components/confirm-dialog';
import { useConsoleToast } from '../../../_components/console-toast';
import { formatConsoleTimestamp } from '@/lib/services/demo-storage';
import {
  SEEDED_SETTINGS,
  settingsService,
  type WorkspaceMemberItem,
  type WorkspaceSettingsBundle,
} from '@/lib/services/settings';
import { AppearanceCard } from './appearance-card';

type SettingsTab =
  | 'general'
  | 'profile'
  | 'members'
  | 'channels'
  | 'notifications'
  | 'security'
  | 'appearance'
  | 'developer';

const SETTINGS_TABS: {
  id: SettingsTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'general', label: 'General', icon: Globe },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'members', label: 'Members', icon: Users },
  { id: 'channels', label: 'Channels', icon: Radio },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: ShieldCheck },
  { id: 'appearance', label: 'Appearance', icon: Monitor },
  { id: 'developer', label: 'API & Developer', icon: Code2 },
];

export function SettingsDashboard() {
  const { toast } = useConsoleToast();
  const [activeTab, setActiveTab] = React.useState<SettingsTab>('general');
  const [bundle, setBundle] =
    React.useState<WorkspaceSettingsBundle>(SEEDED_SETTINGS);

  const [inviteOpen, setInviteOpen] = React.useState(false);
  const [inviteName, setInviteName] = React.useState('');
  const [inviteEmail, setInviteEmail] = React.useState('');
  const [inviteRole, setInviteRole] =
    React.useState<WorkspaceMemberItem['role']>('Operator');

  const [keyOpen, setKeyOpen] = React.useState(false);
  const [newKeyLabel, setNewKeyLabel] = React.useState('');
  const [createdPreviewKey, setCreatedPreviewKey] = React.useState<string | null>(
    null
  );

  const [currentPw, setCurrentPw] = React.useState('');
  const [nextPw, setNextPw] = React.useState('');

  const [confirmAction, setConfirmAction] = React.useState<{
    title: string;
    description: string;
    confirmLabel: string;
    onConfirm: () => void;
  } | null>(null);

  React.useEffect(() => {
    setBundle(settingsService.load());
  }, []);

  const commitSection = (
    updater: (target: WorkspaceSettingsBundle) => WorkspaceSettingsBundle,
    message: string
  ) => {
    const savedSnapshot = settingsService.load();
    settingsService.save(updater(savedSnapshot));
    setBundle((prev) => updater(prev));
    toast({
      tone: 'success',
      title: 'Settings saved (demo)',
      description: message,
    });
  };

  const handleSaveProfile = () => {
    const trimmedName = bundle.profile.fullName.trim();
    const trimmedEmail = bundle.profile.email.trim();
    if (!trimmedName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      toast({
        tone: 'error',
        title: 'Invalid profile details',
        description: 'Enter a non-empty full name and a valid email address.',
      });
      return;
    }
    const nextProfile = {
      ...bundle.profile,
      fullName: trimmedName,
      email: trimmedEmail,
    };
    commitSection(
      (target) => ({ ...target, profile: nextProfile }),
      'Operator profile preferences updated.'
    );
  };

  const handleSaveWebhooks = () => {
    const trimmedUrl = bundle.webhooks.endpointUrl.trim();
    let parsedUrl: URL | null = null;
    try {
      parsedUrl = new URL(trimmedUrl);
    } catch {
      parsedUrl = null;
    }
    if (
      !parsedUrl ||
      (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:')
    ) {
      toast({
        tone: 'error',
        title: 'Invalid webhook URL',
        description: 'Enter a valid http:// or https:// callback endpoint URL.',
      });
      return;
    }
    const nextWebhooks = {
      ...bundle.webhooks,
      endpointUrl: trimmedUrl,
    };
    commitSection(
      (target) => ({ ...target, webhooks: nextWebhooks }),
      'Webhook endpoint and event subscriptions saved.'
    );
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inviteEmail.trim())) {
      toast({
        tone: 'error',
        title: 'Invalid member details',
        description: 'Provide both full name and a valid email address.',
      });
      return;
    }
    const added: WorkspaceMemberItem = {
      id: `mem-${Date.now().toString(36)}`,
      name: inviteName.trim(),
      email: inviteEmail.trim(),
      role: inviteRole,
      addedAt: new Date().toISOString(),
    };
    commitSection(
      (target) => ({ ...target, members: [...target.members, added] }),
      `Invited ${added.name} (${added.role}) in demo workspace.`
    );
    setInviteName('');
    setInviteEmail('');
    setInviteOpen(false);
  };

  const handleGenerateDemoKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyLabel.trim()) {
      toast({
        tone: 'error',
        title: 'Key label required',
        description: 'Enter a descriptive label for the placeholder key.',
      });
      return;
    }
    const suffix = Date.now().toString(36).slice(-4);
    const placeholderPreview = `pf_demo_placeholder_${suffix}`;
    const nextKey = {
      id: `key-${Date.now().toString(36)}`,
      label: newKeyLabel.trim(),
      maskedToken: `pf_demo_••••_${suffix}`,
      scope: 'ingest:write',
      createdAt: new Date().toISOString(),
    };
    setCreatedPreviewKey(placeholderPreview);
    commitSection(
      (target) => ({ ...target, apiKeys: [nextKey, ...target.apiKeys] }),
      'Created synthetic placeholder key (not valid for production auth).'
    );
    setNewKeyLabel('');
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPw || nextPw.length < 8) {
      toast({
        tone: 'error',
        title: 'Invalid password input',
        description: 'Enter your current password and a new password (min 8 chars).',
      });
      return;
    }
    setCurrentPw('');
    setNextPw('');
    toast({
      tone: 'info',
      title: 'Password update simulated',
      description:
        'Password updates require live auth verification on the backend.',
    });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
              Settings
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-0.5 text-xs font-medium text-text-primary shadow-xs">
              <Database className="h-3 w-3 text-brand" aria-hidden="true" />
              <span>Session persisted (demo)</span>
            </span>
          </div>
          <p className="text-sm text-text-secondary">
            Manage workspace preferences, operators, channels, security, appearance, and developer hooks.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setBundle(settingsService.reset());
            toast({
              tone: 'info',
              title: 'Settings restored',
              description: 'Reset workspace settings to seeded defaults.',
            });
          }}
        >
          <RotateCcw className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset defaults</span>
        </Button>
      </div>

      {/* Main Split: Vertical/Wrap Tab Navigation + Panel */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <nav
          aria-label="Settings sections"
          className="flex flex-row gap-1 overflow-x-auto pb-1 lg:col-span-3 lg:flex-col lg:overflow-visible lg:pb-0"
        >
          {SETTINGS_TABS.map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={selected ? 'page' : undefined}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex shrink-0 cursor-pointer items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                  selected
                    ? 'bg-brand-subtle text-brand border border-brand/20'
                    : 'text-text-secondary hover:bg-surface hover:text-text-primary'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="lg:col-span-9 space-y-5">
          {/* A. General */}
          {activeTab === 'general' && (
            <Card className="shadow-xs">
              <CardHeader>
                <CardTitle as="h2" className="text-base">
                  General workspace settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-xs">
                <div>
                  <label
                    htmlFor="set-ws-name"
                    className="mb-1.5 block font-medium text-text-primary"
                  >
                    Workspace name
                  </label>
                  <input
                    id="set-ws-name"
                    type="text"
                    value={bundle.general.workspaceName}
                    onChange={(e) =>
                      setBundle((prev) => ({
                        ...prev,
                        general: {
                          ...prev.general,
                          workspaceName: e.target.value,
                        },
                      }))
                    }
                    className="h-9 w-full max-w-md rounded-md border border-border bg-surface px-3 text-sm text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                  />
                </div>

                <div>
                  <label
                    htmlFor="set-ws-desc"
                    className="mb-1.5 block font-medium text-text-primary"
                  >
                    Workspace description
                  </label>
                  <textarea
                    id="set-ws-desc"
                    rows={3}
                    value={bundle.general.description}
                    onChange={(e) =>
                      setBundle((prev) => ({
                        ...prev,
                        general: {
                          ...prev.general,
                          description: e.target.value,
                        },
                      }))
                    }
                    className="w-full max-w-xl rounded-md border border-border bg-surface px-3 py-2 text-sm text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 max-w-xl sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="set-ws-tz"
                      className="mb-1.5 block font-medium text-text-primary"
                    >
                      Timezone
                    </label>
                    <select
                      id="set-ws-tz"
                      value={bundle.general.timezone}
                      onChange={(e) =>
                        setBundle((prev) => ({
                          ...prev,
                          general: {
                            ...prev.general,
                            timezone: e.target.value,
                          },
                        }))
                      }
                      className="h-9 w-full rounded-md border border-border bg-surface px-2.5 text-sm text-text-primary"
                    >
                      <option value="UTC">UTC (Coordinated Universal Time)</option>
                      <option value="America/New_York">America/New_York</option>
                      <option value="Asia/Kolkata">Asia/Kolkata</option>
                      <option value="Europe/London">Europe/London</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="set-ws-region"
                      className="mb-1.5 block font-medium text-text-primary"
                    >
                      Regional preference
                    </label>
                    <select
                      id="set-ws-region"
                      value={bundle.general.region}
                      onChange={(e) =>
                        setBundle((prev) => ({
                          ...prev,
                          general: {
                            ...prev.general,
                            region: e.target.value,
                          },
                        }))
                      }
                      className="h-9 w-full rounded-md border border-border bg-surface px-2.5 text-sm text-text-primary"
                    >
                      <option value="US-East (Primary)">US-East (Primary)</option>
                      <option value="EU-West">EU-West</option>
                      <option value="AP-South">AP-South</option>
                    </select>
                  </div>
                </div>

                <div className="pt-2">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() =>
                      commitSection(
                        (target) => ({ ...target, general: bundle.general }),
                        'Updated workspace name, timezone, and region.'
                      )
                    }
                  >
                    Save Changes
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* B. Profile */}
          {activeTab === 'profile' && (
            <Card className="shadow-xs">
              <CardHeader>
                <CardTitle as="h2" className="text-base">
                  Operator profile
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-xs">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-brand-subtle text-sm font-semibold text-brand">
                    {bundle.profile.fullName
                      .split(/\s+/)
                      .map((p) => p[0] ?? '')
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-text-primary">
                      {bundle.profile.fullName}
                    </div>
                    <div className="text-text-secondary">
                      {bundle.profile.roleTitle}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 max-w-xl sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="prof-name"
                      className="mb-1.5 block font-medium text-text-primary"
                    >
                      Full name
                    </label>
                    <input
                      id="prof-name"
                      type="text"
                      value={bundle.profile.fullName}
                      onChange={(e) =>
                        setBundle((prev) => ({
                          ...prev,
                          profile: {
                            ...prev.profile,
                            fullName: e.target.value,
                          },
                        }))
                      }
                      className="h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-text-primary"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="prof-email"
                      className="mb-1.5 block font-medium text-text-primary"
                    >
                      Email address
                    </label>
                    <input
                      id="prof-email"
                      type="email"
                      value={bundle.profile.email}
                      onChange={(e) =>
                        setBundle((prev) => ({
                          ...prev,
                          profile: { ...prev.profile, email: e.target.value },
                        }))
                      }
                      className="h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-text-primary"
                    />
                  </div>
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleSaveProfile}
                >
                  Update Profile
                </Button>
              </CardContent>
            </Card>
          )}

          {/* C. Workspace Members */}
          {activeTab === 'members' && (
            <Card className="shadow-xs">
              <CardHeader className="flex-row items-center justify-between gap-2 space-y-0">
                <div>
                  <CardTitle as="h2" className="text-base">
                    Workspace members
                  </CardTitle>
                  <p className="mt-0.5 text-xs text-text-secondary">
                    Demo access directory (RBAC enforcement pending P1 milestone)
                  </p>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setInviteOpen(true)}
                >
                  <Plus className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                  <span>Invite Member</span>
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bundle.members.map((member) => (
                      <TableRow key={member.id}>
                        <TableCell className="font-medium text-text-primary">
                          {member.name}
                        </TableCell>
                        <TableCell className="text-xs text-text-secondary">
                          {member.email}
                        </TableCell>
                        <TableCell>
                          <select
                            aria-label={`Role for ${member.name}`}
                            value={member.role}
                            onChange={(e) => {
                              const role = e.target
                                .value as WorkspaceMemberItem['role'];
                              commitSection(
                                (target) => ({
                                  ...target,
                                  members: target.members.map((m) =>
                                    m.id === member.id ? { ...m, role } : m
                                  ),
                                }),
                                `Updated ${member.name}'s role to ${role}.`
                              );
                            }}
                            className="h-7 rounded border border-border bg-surface px-2 text-xs text-text-primary"
                          >
                            <option value="Admin">Admin</option>
                            <option value="Engineering Lead">
                              Engineering Lead
                            </option>
                            <option value="Operator">Operator</option>
                          </select>
                        </TableCell>
                        <TableCell className="text-xs text-text-secondary whitespace-nowrap">
                          {formatConsoleTimestamp(member.addedAt, true)}
                        </TableCell>
                        <TableCell className="text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmAction({
                                title: 'Remove workspace member?',
                                description: `Remove ${member.name} (${member.email}) from the demo roster?`,
                                confirmLabel: 'Remove member',
                                onConfirm: () =>
                                  commitSection(
                                    (target) => ({
                                      ...target,
                                      members: target.members.filter(
                                        (m) => m.id !== member.id
                                      ),
                                    }),
                                    `Removed ${member.name} from demo roster.`
                                  ),
                              })
                            }
                            aria-label={`Remove ${member.name}`}
                            className="cursor-pointer rounded-md border border-border bg-surface p-1.5 text-danger hover:bg-danger-bg"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {/* D. Channels */}
          {activeTab === 'channels' && (
            <Card className="shadow-xs">
              <CardHeader>
                <CardTitle as="h2" className="text-base">
                  Channel configuration (simulated)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                {[
                  {
                    key: 'whatsapp' as const,
                    title: 'WhatsApp (Meta Cloud API)',
                    desc: 'Business Account pairing, sender Phone Number ID, and webhook gateway.',
                    href: '/workspace/whatsapp',
                    active: bundle.channels.whatsappSimulatedConnected,
                  },
                  {
                    key: 'email' as const,
                    title: 'Email (Amazon SES / Resend)',
                    desc: 'Transactional delivery relay and bounce tracking (planned phase).',
                    href: '/workspace/email',
                    active: bundle.channels.emailSimulatedConnected,
                  },
                ].map((ch) => (
                  <div
                    key={ch.key}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-surface-subtle/40 p-3.5"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-text-primary">
                          {ch.title}
                        </span>
                        <StatusBadge
                          status={ch.active ? 'brand' : 'warning'}
                          label={
                            ch.active ? 'Simulated preview' : 'Not connected'
                          }
                        />
                      </div>
                      <p className="text-text-secondary">{ch.desc}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button asChild variant="outline" size="sm">
                        <Link href={ch.href}>Inspect</Link>
                      </Button>
                      <Button
                        variant={ch.active ? 'destructive' : 'primary'}
                        size="sm"
                        onClick={() => {
                          if (ch.active) {
                            setConfirmAction({
                              title: `Disconnect ${ch.title}?`,
                              description:
                                'Reset simulated channel state back to Not connected.',
                              confirmLabel: 'Disconnect',
                              onConfirm: () =>
                                commitSection(
                                  (target) => ({
                                    ...target,
                                    channels: {
                                      ...target.channels,
                                      [ch.key === 'whatsapp'
                                        ? 'whatsappSimulatedConnected'
                                        : 'emailSimulatedConnected']: false,
                                    },
                                  }),
                                  `${ch.title} marked Not connected.`
                                ),
                            });
                          } else {
                            toast({
                              tone: 'info',
                              title: 'Backend setup required',
                              description: `${ch.title} requires server-side configuration via @pathixo/configuration.`,
                            });
                          }
                        }}
                      >
                        {ch.active ? 'Disconnect' : 'Configure'}
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* E. Notifications */}
          {activeTab === 'notifications' && (
            <Card className="shadow-xs">
              <CardHeader>
                <CardTitle as="h2" className="text-base">
                  Alert &amp; notification preferences
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                {[
                  {
                    key: 'executionFailures' as const,
                    label: 'Execution failure alerts',
                    desc: 'Notify when workflow runs exhaust retries or hit dead-letter queues.',
                  },
                  {
                    key: 'workflowStatusChanges' as const,
                    label: 'Workflow status changes',
                    desc: 'Alert when operators activate, pause, or archive workflows.',
                  },
                  {
                    key: 'usageThresholdAlerts' as const,
                    label: 'Usage threshold warnings',
                    desc: 'Alert at 75% and 90% of configured monthly quota caps.',
                  },
                  {
                    key: 'systemUpdates' as const,
                    label: 'System maintenance updates',
                    desc: 'Receive engineering announcements and release advisories.',
                  },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex cursor-pointer items-center justify-between gap-4 rounded-md border border-border bg-surface-subtle/40 p-3"
                  >
                    <div>
                      <div className="font-medium text-text-primary">
                        {item.label}
                      </div>
                      <div className="text-text-secondary">{item.desc}</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={bundle.notifications[item.key]}
                      onChange={(e) => {
                        const nextChecked = e.target.checked;
                        commitSection(
                          (target) => ({
                            ...target,
                            notifications: {
                              ...target.notifications,
                              [item.key]: nextChecked,
                            },
                          }),
                          `Updated ${item.label.toLowerCase()}.`
                        );
                      }}
                      className="h-4 w-4 cursor-pointer accent-brand"
                    />
                  </label>
                ))}
              </CardContent>
            </Card>
          )}

          {/* F. Security */}
          {activeTab === 'security' && (
            <div className="space-y-4">
              <Card className="shadow-xs">
                <CardHeader>
                  <CardTitle as="h2" className="text-base">
                    Change password (simulated)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form
                    onSubmit={handlePasswordChange}
                    className="space-y-3 max-w-md text-xs"
                  >
                    <div>
                      <label
                        htmlFor="sec-cur-pw"
                        className="mb-1 block font-medium text-text-primary"
                      >
                        Current password
                      </label>
                      <input
                        id="sec-cur-pw"
                        type="password"
                        value={currentPw}
                        onChange={(e) => setCurrentPw(e.target.value)}
                        className="h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-text-primary"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="sec-next-pw"
                        className="mb-1 block font-medium text-text-primary"
                      >
                        New password
                      </label>
                      <input
                        id="sec-next-pw"
                        type="password"
                        value={nextPw}
                        onChange={(e) => setNextPw(e.target.value)}
                        className="h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-text-primary"
                      />
                    </div>
                    <Button type="submit" variant="primary" size="sm">
                      Update password
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card className="shadow-xs">
                <CardHeader>
                  <CardTitle as="h2" className="text-base">
                    Active sessions (demo)
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-xs">
                  {bundle.sessions.map((sess) => (
                    <div
                      key={sess.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border px-3 py-2.5"
                    >
                      <div>
                        <div className="font-medium text-text-primary">
                          {sess.device}{' '}
                          {sess.current && (
                            <Badge variant="success" className="ml-1.5">
                              Current
                            </Badge>
                          )}
                        </div>
                        <div className="text-text-secondary">
                          {sess.location} · {sess.lastActive}
                        </div>
                      </div>
                      {!sess.current && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setConfirmAction({
                              title: 'Revoke session?',
                              description: `Terminate session on ${sess.device}?`,
                              confirmLabel: 'Revoke session',
                              onConfirm: () =>
                                commitSection(
                                  (target) => ({
                                    ...target,
                                    sessions: target.sessions.filter(
                                      (s) => s.id !== sess.id
                                    ),
                                  }),
                                  `Revoked session (${sess.device}).`
                                ),
                            })
                          }
                        >
                          Revoke
                        </Button>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          )}

          {/* G. Appearance */}
          {activeTab === 'appearance' && <AppearanceCard />}

          {/* H. API & Developer */}
          {activeTab === 'developer' && (
            <div className="space-y-4">
              <Card className="shadow-xs">
                <CardHeader className="flex-row items-center justify-between gap-2 space-y-0">
                  <div>
                    <CardTitle as="h2" className="text-base">
                      API keys (placeholder masks only)
                    </CardTitle>
                    <p className="mt-0.5 text-xs text-text-secondary">
                      Real secrets live on server config and are never exposed in demo state.
                    </p>
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      setCreatedPreviewKey(null);
                      setKeyOpen(true);
                    }}
                  >
                    <KeyRound className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                    <span>Generate key</span>
                  </Button>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Label</TableHead>
                        <TableHead>Token Mask</TableHead>
                        <TableHead>Scope</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {bundle.apiKeys.map((key) => (
                        <TableRow key={key.id}>
                          <TableCell className="font-medium text-text-primary">
                            {key.label}
                          </TableCell>
                          <TableCell className="font-mono text-xs text-text-secondary">
                            {key.maskedToken}
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">{key.scope}</Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                setConfirmAction({
                                  title: 'Revoke API key?',
                                  description: `Remove placeholder key "${key.label}"?`,
                                  confirmLabel: 'Revoke key',
                                  onConfirm: () =>
                                    commitSection(
                                      (target) => ({
                                        ...target,
                                        apiKeys: target.apiKeys.filter(
                                          (k) => k.id !== key.id
                                        ),
                                      }),
                                      `Revoked "${key.label}".`
                                    ),
                                })
                              }
                            >
                              Revoke
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              <Card className="shadow-xs">
                <CardHeader>
                  <CardTitle as="h2" className="text-base">
                    Webhook subscriptions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <div>
                    <label
                      htmlFor="dev-webhook-url"
                      className="mb-1 block font-medium text-text-primary"
                    >
                      Callback endpoint URL
                    </label>
                    <input
                      id="dev-webhook-url"
                      type="url"
                      value={bundle.webhooks.endpointUrl}
                      onChange={(e) =>
                        setBundle((prev) => ({
                          ...prev,
                          webhooks: {
                            ...prev.webhooks,
                            endpointUrl: e.target.value,
                          },
                        }))
                      }
                      className="h-9 w-full rounded-md border border-border bg-surface px-3 font-mono text-xs text-text-primary"
                    />
                  </div>

                  <div className="flex flex-wrap gap-3 pt-1">
                    {(
                      [
                        ['messageDelivered', 'message.delivered'],
                        ['messageFailed', 'message.failed'],
                        ['workflowCompleted', 'workflow.completed'],
                        ['contactOptOut', 'contact.opt_out'],
                      ] as const
                    ).map(([key, label]) => (
                      <label
                        key={key}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-border bg-surface-subtle/50 px-2.5 py-1.5"
                      >
                        <input
                          type="checkbox"
                          checked={bundle.webhooks.events[key]}
                          onChange={(e) =>
                            setBundle((prev) => ({
                              ...prev,
                              webhooks: {
                                ...prev.webhooks,
                                events: {
                                  ...prev.webhooks.events,
                                  [key]: e.target.checked,
                                },
                              },
                            }))
                          }
                          className="accent-brand"
                        />
                        <span className="font-mono text-text-primary">
                          {label}
                        </span>
                      </label>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                    <Link
                      href="/workspace/operations"
                      className="inline-flex items-center gap-1.5 text-brand hover:underline"
                    >
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Inspect webhook events in Operations</span>
                    </Link>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={handleSaveWebhooks}
                    >
                      Save webhook config
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>

      {/* Invite Member Modal */}
      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Invite workspace member (demo)</DialogTitle>
            <DialogDescription>
              Adds an operator to this session roster without sending emails.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleInviteSubmit} className="space-y-3 text-xs">
            <div>
              <label
                htmlFor="inv-name"
                className="mb-1 block font-medium text-text-primary"
              >
                Full name
              </label>
              <input
                id="inv-name"
                type="text"
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                placeholder="Alex Rivera"
                className="h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-text-primary"
              />
            </div>
            <div>
              <label
                htmlFor="inv-email"
                className="mb-1 block font-medium text-text-primary"
              >
                Email
              </label>
              <input
                id="inv-email"
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="alex@example.com"
                className="h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-text-primary"
              />
            </div>
            <div>
              <label
                htmlFor="inv-role"
                className="mb-1 block font-medium text-text-primary"
              >
                Role
              </label>
              <select
                id="inv-role"
                value={inviteRole}
                onChange={(e) =>
                  setInviteRole(e.target.value as WorkspaceMemberItem['role'])
                }
                className="h-8 w-full rounded-md border border-border bg-surface px-2 text-xs text-text-primary"
              >
                <option value="Operator">Operator</option>
                <option value="Engineering Lead">Engineering Lead</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setInviteOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Add member
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Generate Placeholder API Key Modal */}
      <Dialog open={keyOpen} onOpenChange={setKeyOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create synthetic API key placeholder</DialogTitle>
            <DialogDescription>
              Generates a non-functional demo identifier for UI testing.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleGenerateDemoKey} className="space-y-3 text-xs">
            <div>
              <label
                htmlFor="key-label"
                className="mb-1 block font-medium text-text-primary"
              >
                Key label
              </label>
              <input
                id="key-label"
                type="text"
                value={newKeyLabel}
                onChange={(e) => setNewKeyLabel(e.target.value)}
                placeholder="Staging Lead Ingestion"
                className="h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-text-primary"
              />
            </div>
            {createdPreviewKey && (
              <div className="rounded-md border border-border bg-surface-subtle p-2.5 font-mono text-text-primary">
                Created placeholder: {createdPreviewKey}
              </div>
            )}
            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setKeyOpen(false)}
              >
                Close
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Generate placeholder
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={confirmAction !== null}
        onOpenChange={(open) => {
          if (!open) setConfirmAction(null);
        }}
        title={confirmAction?.title ?? ''}
        description={confirmAction?.description ?? ''}
        confirmLabel={confirmAction?.confirmLabel ?? 'Confirm'}
        destructive
        onConfirm={() => {
          confirmAction?.onConfirm();
        }}
      />
    </div>
  );
}
