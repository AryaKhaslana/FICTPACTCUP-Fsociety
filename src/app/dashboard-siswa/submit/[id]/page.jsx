export const dynamic = 'force-dynamic';

import React from 'react';
import { notFound, redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getUserSafe, getSubmissionByQuestForStudentSafe } from '@/lib/dataService';
import Navbar from '@/app/components/Navbar';
import SubmitQuestClient from './SubmitQuestClient';

export const metadata = {
  title: 'Kumpulkan Karya | XPACT',
};

export default async function SubmitQuestPage({ params }) {
  const resolvedParams = await params;
  const questId = Number(resolvedParams.id);

  if (!questId || Number.isNaN(questId)) {
    return notFound();
  }

  const session = await getSessionUser();
  if (!session || !session.id) {
    redirect('/login');
  }

  const [user, submission] = await Promise.all([
    getUserSafe(session.id),
    getSubmissionByQuestForStudentSafe(questId, session.id),
  ]);

  if (!user) {
    redirect('/login');
  }
  if (user.role === 'UMKM') {
    redirect('/dashboard-umkm');
  }
  if (!submission) {
    return notFound();
  }

  return (
    <div className="min-h-dvh bg-[#0E0D0C] text-[#F2F2F0] pb-24">
      <Navbar user={user} />
      <main className="mx-auto max-w-[840px] px-4 sm:px-6 pt-8">
        <SubmitQuestClient submission={submission} />
      </main>
    </div>
  );
}
