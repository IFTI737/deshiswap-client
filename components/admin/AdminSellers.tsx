'use client';

import { useState } from 'react';
import { AdminApplications } from './AdminApplications';
import { AdminUsers } from './AdminUsers';

export function AdminSellers() {
  // Changing the key loads the seller table again after an application was answered.
  const [version, setVersion] = useState(0);

  return (
    <div className="space-y-10">
      <section>
        <h2 className="mb-4 text-2xl font-bold">Applications to review</h2>
        <AdminApplications onReviewed={() => setVersion((value) => value + 1)} />
      </section>
      <section>
        <h2 className="mb-4 text-2xl font-bold">All sellers</h2>
        <AdminUsers key={version} role="seller" />
      </section>
    </div>
  );
}
