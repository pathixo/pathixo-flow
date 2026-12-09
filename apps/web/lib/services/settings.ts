import {
  clearSessionState,
  readSessionState,
  writeSessionState,
} from './demo-storage';

export interface WorkspaceGeneralSettings {
  workspaceName: string;
  description: string;
  timezone: string;
  region: string;
}

export interface OperatorProfileSettings {
  fullName: string;
  email: string;
  roleTitle: string;
}

export interface WorkspaceMemberItem {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Engineering Lead' | 'Operator';
  addedAt: string;
}

export interface NotificationSettings {
  executionFailures: boolean;
  workflowStatusChanges: boolean;
  usageThresholdAlerts: boolean;
  systemUpdates: boolean;
}

export interface SessionRecord {
  id: string;
  device: string;
  location: string;
  lastActive: string;
  current: boolean;
}

export interface SyntheticApiKeyItem {
  id: string;
  label: string;
  maskedToken: string;
  scope: string;
  createdAt: string;
}

export interface WebhookConfigSettings {
  endpointUrl: string;
  events: {
    messageDelivered: boolean;
    messageFailed: boolean;
    workflowCompleted: boolean;
    contactOptOut: boolean;
  };
}

export interface WorkspaceSettingsBundle {
  general: WorkspaceGeneralSettings;
  profile: OperatorProfileSettings;
  members: WorkspaceMemberItem[];
  channels: {
    whatsappSimulatedConnected: boolean;
    emailSimulatedConnected: boolean;
  };
  notifications: NotificationSettings;
  sessions: SessionRecord[];
  apiKeys: SyntheticApiKeyItem[];
  webhooks: WebhookConfigSettings;
}

const STORAGE_KEY = 'pathixo_demo_settings_v1';

export const SEEDED_SETTINGS: WorkspaceSettingsBundle = {
  general: {
    workspaceName: 'Acme Retail',
    description:
      'Controlled pilot workspace for WhatsApp lead acknowledgement and operational monitoring.',
    timezone: 'UTC',
    region: 'US-East (Primary)',
  },
  profile: {
    fullName: 'Rohan Jha',
    email: 'rohan.jha@example.com',
    roleTitle: 'Platform Engineer',
  },
  members: [
    {
      id: 'mem-1',
      name: 'Rohan Jha',
      email: 'rohan.jha@example.com',
      role: 'Admin',
      addedAt: '2026-11-01T10:00:00Z',
    },
    {
      id: 'mem-2',
      name: 'Abhijeet Jha',
      email: 'abhijeet@example.com',
      role: 'Engineering Lead',
      addedAt: '2026-11-01T10:00:00Z',
    },
    {
      id: 'mem-3',
      name: 'Sagnik B.',
      email: 'sagnik@example.com',
      role: 'Operator',
      addedAt: '2026-11-18T14:30:00Z',
    },
  ],
  channels: {
    whatsappSimulatedConnected: false,
    emailSimulatedConnected: false,
  },
  notifications: {
    executionFailures: true,
    workflowStatusChanges: true,
    usageThresholdAlerts: true,
    systemUpdates: false,
  },
  sessions: [
    {
      id: 'sess-current',
      device: 'Chrome on Windows',
      location: 'Local Dev Session',
      lastActive: 'Active now',
      current: true,
    },
    {
      id: 'sess-secondary',
      device: 'Firefox on Linux',
      location: 'Staging Verification',
      lastActive: '2026-12-08T18:10:00Z',
      current: false,
    },
  ],
  apiKeys: [
    {
      id: 'key-1',
      label: 'Ingest Webhook Preview Key (Placeholder)',
      maskedToken: 'pf_demo_••••_a19f',
      scope: 'ingest:write',
      createdAt: '2026-11-20T09:00:00Z',
    },
  ],
  webhooks: {
    endpointUrl: 'https://example.com/webhooks/pathixo-events',
    events: {
      messageDelivered: true,
      messageFailed: true,
      workflowCompleted: false,
      contactOptOut: true,
    },
  },
};

export const settingsService = {
  load(): WorkspaceSettingsBundle {
    return readSessionState<WorkspaceSettingsBundle>(
      STORAGE_KEY,
      SEEDED_SETTINGS
    );
  },

  save(next: WorkspaceSettingsBundle): WorkspaceSettingsBundle {
    writeSessionState(STORAGE_KEY, next);
    return next;
  },

  reset(): WorkspaceSettingsBundle {
    clearSessionState(STORAGE_KEY);
    return SEEDED_SETTINGS;
  },
};
