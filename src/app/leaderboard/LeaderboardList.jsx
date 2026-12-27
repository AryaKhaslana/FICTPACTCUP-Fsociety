'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { formatXp, getInitials } from '@/lib/questMedia';

const PERIODS = [
  { id: 'all', label: 'Sepanjang masa' },
  { id: 'month', label: '30 hari terakhir' },
  { id: 'week', label: '7 hari terakhir' },
];

export default function LeaderboardList({ initialUsers = [], currentUserId = null }) {
  const [period, setPeriod] = useState('all');
  const [users, setUsers] = useState(initialUsers);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handlePeriodChange = async (nextPeriod) => {
    if (nextPeriod === period) return;
    setPeriod(nextPeriod);
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch(`/api/leaderboard?period=${nextPeriod}`);
      const json = await res.json();
      if (res.ok && json.success && Array.isArray(json.data)) {
        setUsers(json.data);
      } else {
        setErrorMsg(json.message || 'Gagal memuat peringkat.');
      }
    } catch {
      setErrorMsg('Gagal terhubung ke server saat mengganti periode.');
    } finally {
      setLoading(false);
    }
  };

  const topThree = users.slice(0, 3);
  const currentUserIdx = currentUserId
    ? users.findIndex((u) => Number(u.id) === Number(currentUserId))
    : -1;
  const currentUserEntry = currentUserIdx >= 0 ? { ...users[currentUserIdx], rank: currentUserIdx + 1 } : null;

  return (
    <div className="w-full flex flex-col gap-6">
      {/* Real working period filter tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2A2723] pb-3">
        <div role="tablist" aria-label="Filter periode peringkat" className="flex items-center gap-6">
          {PERIODS.map((p) => {
            const active = period === p.id;
            return (
              <button
                key={p.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => handlePeriodChange(p.id)}
                className={`text-sm pb-3 -mb-3.5 transition-colors cursor-pointer border-b-2 ${
                  active
                    ? 'text-[#F2F2F0] font-semibold border-[#E8A317]'
                    : 'text-[#A6A096] hover:text-[#F2F2F0] border-transparent'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
        {loading && <span className="text-xs text-[#A6A096]">Memperbarui peringkat...</span>}
      </div>

      {errorMsg && (
        <div role="alert" className="p-3.5 bg-[#2B1717] text-[#FCA5A5] text-sm">
          {errorMsg}
        </div>
      )}

      {/* Top 3 Highlight Strip */}
      {topThree.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {topThree.map((student, idx) => (
            <Link
              key={student.id}
              href={`/profile/${student.id}`}
              className={`p-5 flex flex-col justify-between gap-4 transition-colors ${
                idx === 0
                  ? 'bg-[#231D12] border border-[#E8A317]'
                  : 'bg-[#171614] hover:bg-[#1E1D1A]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`font-display text-2xl font-extrabold tabular-nums ${idx === 0 ? 'text-[#E8A317]' : 'text-[#A6A096]'}`}>
                  #{idx + 1}
                </span>
                <span className="text-[13px] text-[#A6A096] tabular-nums">
                  {student.questsDone || 0} misi selesai
                </span>
              </div>

              <div className="flex items-center gap-3.5">
                {student.avatarUrl ? (
                  <img
                    src={student.avatarUrl}
                    alt={student.name}
                    width={44}
                    height={44}
                    className="w-11 h-11 object-cover bg-[#23211E] shrink-0"
                  />
                ) : (
                  <span className="w-11 h-11 bg-[#23211E] text-[#E8A317] text-sm font-bold flex items-center justify-center shrink-0">
                    {getInitials(student.name)}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="font-display text-base font-bold text-[#F2F2F0] truncate">
                    {student.name}
                  </p>
                  <p className="text-[13px] text-[#A6A096] line-clamp-1">{student.role}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#2A2723] flex items-center justify-between text-sm">
                <span className="text-[13px] text-[#A6A096]">Level {student.level || 1}</span>
                <span className="font-bold text-[#E8A317] tabular-nums">
                  {formatXp(student.xp)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Full Clean Rankings Table */}
      {users.length === 0 ? (
        <div className="bg-[#171614] p-10 text-center">
          <p className="text-base font-semibold text-[#F2F2F0]">Belum ada siswa pada periode ini</p>
          <p className="mt-1 text-sm text-[#A6A096]">
            Selesaikan dan verifikasi misi UMKM untuk tampil di papan peringkat.
          </p>
        </div>
      ) : (
        <div className="bg-[#171614] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#2A2723] text-[13px] text-[#A6A096]">
                <th className="py-3 px-5 font-medium w-16">Rank</th>
                <th className="py-3 px-4 font-medium">Siswa</th>
                <th className="py-3 px-4 font-medium text-right hidden sm:table-cell">Misi Selesai</th>
                <th className="py-3 px-5 font-medium text-right">Total XP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2723] text-sm">
              {users.map((u, idx) => {
                const isSelf = currentUserId && Number(u.id) === Number(currentUserId);
                return (
                  <tr
                    key={u.id}
                    className={`hover:bg-[#1E1D1A] transition-colors ${isSelf ? 'bg-[#1D1A14]' : ''}`}
                  >
                    <td className="py-3.5 px-5 font-semibold text-[#A6A096] tabular-nums">
                      #{idx + 1}
                    </td>
                    <td className="py-3.5 px-4">
                      <Link href={`/profile/${u.id}`} className="flex items-center gap-3 group">
                        {u.avatarUrl ? (
                          <img src={u.avatarUrl} alt={u.name} width={32} height={32} className="w-8 h-8 object-cover bg-[#23211E] shrink-0" />
                        ) : (
                          <span className="w-8 h-8 bg-[#23211E] text-[#E8A317] text-xs font-bold flex items-center justify-center shrink-0">
                            {getInitials(u.name)}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="font-semibold text-[#F2F2F0] group-hover:text-[#E8A317] transition-colors truncate">
                            {u.name} {isSelf ? '(Anda)' : ''}
                          </p>
                          <p className="text-[13px] text-[#A6A096] truncate max-w-md">{u.role}</p>
                        </div>
                      </Link>
                    </td>
                    <td className="py-3.5 px-4 text-right text-[#D6CFC2] tabular-nums hidden sm:table-cell">
                      {u.questsDone || 0}
                    </td>
                    <td className="py-3.5 px-5 text-right font-bold text-[#E8A317] tabular-nums">
                      {formatXp(u.xp)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {currentUserEntry && (
        <div className="bg-[#231D12] border border-[#E8A317] px-5 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="font-display text-xl font-extrabold text-[#E8A317] tabular-nums">
              #{currentUserEntry.rank}
            </span>
            <div>
              <p className="text-sm font-bold text-[#F2F2F0]">Posisi Anda: {currentUserEntry.name}</p>
              <p className="text-xs text-[#A6A096] tabular-nums">
                {currentUserEntry.questsDone || 0} misi selesai pada periode terpilih
              </p>
            </div>
          </div>
          <Link
            href="/profile"
            className="text-sm font-bold text-[#E8A317] hover:text-[#F2F2F0] tabular-nums"
          >
            {formatXp(currentUserEntry.xp)}
          </Link>
        </div>
      )}
    </div>
  );
}
