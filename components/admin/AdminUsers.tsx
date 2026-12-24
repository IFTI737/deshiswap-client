'use client';

import { useState } from 'react';
import { Users } from 'lucide-react';
import type { Column } from '@/components/dashboard/DataTable';
import { ResourceList } from '@/components/dashboard/ResourceList';
import { Avatar } from '@/components/shared/Avatar';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { apiSend } from '@/lib/api';
import type { UserProfile } from '@/lib/api-types';
import { formatDate } from '@/lib/format';
import { runAction } from '@/lib/run-action';
import { UserDetailsDialog } from './UserDetailsDialog';

type Step = 'view' | 'ban' | 'unban' | 'promote' | 'suspend' | 'reinstate';

const DIALOGS: Record<Exclude<Step, 'view'>, { title: string; text: string; confirmLabel: string; success: string; tone?: 'danger' }> = {
  ban: { title: 'Ban this account?', text: 'is logged out now and cannot log in again. Their listings are hidden.', confirmLabel: 'Ban account', success: 'Account banned', tone: 'danger' },
  unban: { title: 'Unban this account?', text: 'can log in again.', confirmLabel: 'Unban account', success: 'Account unbanned' },
  promote: { title: 'Make this user a seller?', text: 'can post listings right away, without an application.', confirmLabel: 'Make seller', success: 'User is now a seller' },
  suspend: { title: 'Suspend this seller?', text: 'cannot sell and their listings are hidden. They can still buy.', confirmLabel: 'Suspend seller', success: 'Seller suspended', tone: 'danger' },
  reinstate: { title: 'Allow this seller to sell?', text: 'can post listings, and hidden listings come back.', confirmLabel: 'Approve seller', success: 'Seller approved' },
};

export function AdminUsers({ role }: { role: 'user' | 'seller' }) {
  const [current, setCurrent] = useState<{ user: UserProfile; step: Step; reload: () => void } | null>(null);
  const close = () => setCurrent(null);
  const isSellers = role === 'seller';

  const columns = (reload: () => void): Column<UserProfile>[] => {
    const open = (user: UserProfile, step: Step) => setCurrent({ user, step, reload });

    return [
      {
        header: isSellers ? 'Seller' : 'User',
        cell: (user) => (
          <span className="flex items-center gap-3 max-lg:flex-row-reverse">
            <Avatar name={user.name} image={user.image} />
            <span className="min-w-0">
              <span className="block font-semibold">{(isSellers && user.businessName) || user.name}</span>
              <span className="block break-all text-muted">{user.email}</span>
            </span>
          </span>
        ),
      },
      { header: 'Phone', cell: (user) => user.phone || 'Not added' },
      { header: 'Joined', cell: (user) => <span className="whitespace-nowrap">{formatDate(user.createdAt)}</span> },
      {
        header: 'Status',
        cell: (user) =>
          user.isBanned ? (
            <StatusBadge status="banned" />
          ) : isSellers && user.sellerStatus ? (
            <StatusBadge status={user.sellerStatus} label={user.sellerStatus === 'approved' ? 'Approved' : undefined} />
          ) : (
            <StatusBadge status="approved" />
          ),
      },
      {
        header: 'Action',
        cell: (user) => (
          <span className="inline-flex flex-wrap justify-end gap-2 lg:justify-start">
            <Button size="sm" variant="outline" onClick={() => open(user, 'view')}>
              Details
            </Button>
            {!isSellers && !user.isBanned ? (
              <Button size="sm" variant="outline" onClick={() => open(user, 'promote')}>
                Make seller
              </Button>
            ) : null}
            {isSellers && user.sellerStatus === 'approved' ? (
              <Button size="sm" variant="danger-outline" onClick={() => open(user, 'suspend')}>
                Suspend
              </Button>
            ) : null}
            {isSellers && (user.sellerStatus === 'suspended' || user.sellerStatus === 'rejected') ? (
              <Button size="sm" variant="outline" onClick={() => open(user, 'reinstate')}>
                Approve
              </Button>
            ) : null}
            <Button size="sm" variant={user.isBanned ? 'outline' : 'danger-outline'} onClick={() => open(user, user.isBanned ? 'unban' : 'ban')}>
              {user.isBanned ? 'Unban' : 'Ban'}
            </Button>
          </span>
        ),
      },
    ];
  };

  const confirm = (user: UserProfile, step: Exclude<Step, 'view'>) =>
    step === 'ban' || step === 'unban'
      ? apiSend('PATCH', `/admin/users/${user._id}/ban`, { isBanned: step === 'ban' })
      : apiSend('PATCH', `/admin/users/${user._id}/seller-status`, { sellerStatus: step === 'suspend' ? 'suspended' : 'approved' });

  return (
    <>
      <ResourceList<UserProfile>
        endpoint={`/admin/users?role=${role}`}
        itemName={role}
        columns={columns}
        searchPlaceholder="Name or email"
        filters={[
          ...(isSellers
            ? [
                {
                  name: 'sellerStatus',
                  label: 'Seller status',
                  options: [
                    ['pending', 'Pending'],
                    ['approved', 'Approved'],
                    ['rejected', 'Rejected'],
                    ['suspended', 'Suspended'],
                  ] as const,
                },
              ]
            : []),
          {
            name: 'banned',
            label: 'Access',
            options: [
              ['false', 'Allowed'],
              ['true', 'Banned'],
            ] as const,
          },
        ]}
        empty={{ icon: Users, title: isSellers ? 'No sellers yet' : 'No users yet', description: 'Accounts appear here after people register.' }}
      />
      {current?.step === 'view' ? <UserDetailsDialog userId={current.user._id} name={current.user.name} onClose={close} /> : null}
      {current && current.step !== 'view' ? (
        <ConfirmDialog
          open
          onOpenChange={close}
          title={DIALOGS[current.step].title}
          description={`${current.user.name} ${DIALOGS[current.step].text}`}
          confirmLabel={DIALOGS[current.step].confirmLabel}
          tone={DIALOGS[current.step].tone}
          onConfirm={() => {
            const { user, step, reload } = current;
            return step === 'view' ? Promise.resolve(false) : runAction(() => confirm(user, step), DIALOGS[step].success, reload);
          }}
        />
      ) : null}
    </>
  );
}
