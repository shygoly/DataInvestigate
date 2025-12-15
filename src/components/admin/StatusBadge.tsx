// src/components/admin/StatusBadge.tsx

type SessionStatus = 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED';
type ContactStatus = 'PENDING' | 'CONTACTED' | 'CONVERTED' | 'CLOSED';

interface StatusBadgeProps {
  status: SessionStatus | ContactStatus;
  type?: 'session' | 'contact';
}

const sessionStatusConfig: Record<SessionStatus, { label: string; className: string }> = {
  IN_PROGRESS: {
    label: '进行中',
    className: 'bg-yellow-100 text-yellow-800',
  },
  COMPLETED: {
    label: '已完成',
    className: 'bg-green-100 text-green-800',
  },
  ABANDONED: {
    label: '已放弃',
    className: 'bg-gray-100 text-gray-800',
  },
};

const contactStatusConfig: Record<ContactStatus, { label: string; className: string }> = {
  PENDING: {
    label: '待处理',
    className: 'bg-yellow-100 text-yellow-800',
  },
  CONTACTED: {
    label: '已联系',
    className: 'bg-blue-100 text-blue-800',
  },
  CONVERTED: {
    label: '已转化',
    className: 'bg-green-100 text-green-800',
  },
  CLOSED: {
    label: '已关闭',
    className: 'bg-gray-100 text-gray-800',
  },
};

export default function StatusBadge({ status, type = 'session' }: StatusBadgeProps) {
  const config =
    type === 'session'
      ? sessionStatusConfig[status as SessionStatus]
      : contactStatusConfig[status as ContactStatus];

  if (!config) {
    return <span className="text-gray-500">{status}</span>;
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.className}`}
    >
      {config.label}
    </span>
  );
}
