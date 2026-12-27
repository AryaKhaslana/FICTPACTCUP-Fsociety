import React from 'react';
import Link from 'next/link';
import { getLeaderboardSafe } from '@/lib/dataService';
import { formatXp, getInitials, getStudentRank } from '@/lib/questMedia';

export default async function EksplorSiswaPage() {
  const students = await getLeaderboardSafe('all');

  return (
    <main className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-8 pb-24">
      <div className="mb-8">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F2F2F0]">
          Cari Siswa SMK
        </h1>
        <p className="mt-1 text-sm text-[#A6A096]">
          Daftar siswa dengan rekam jejak XP dan misi selesai untuk kolaborasi UMKM Anda.
        </p>
      </div>

      {students.length === 0 ? (
        <div className="bg-[#171614] border border-[#2A2723] p-10 text-center">
          <p className="text-sm font-semibold text-[#F2F2F0]">Belum ada siswa terdaftar</p>
          <p className="mt-1 text-xs text-[#A6A096]">
            Data siswa SMK akan muncul di sini setelah mendaftar atau menyelesaikan misi.
          </p>
        </div>
      ) : (
        <div className="bg-[#171614] border border-[#2A2723] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#2A2723] text-xs text-[#A6A096]">
                <th className="py-3.5 px-5 font-medium w-16">Peringkat</th>
                <th className="py-3.5 px-4 font-medium">Siswa</th>
                <th className="py-3.5 px-4 font-medium">Jenjang</th>
                <th className="py-3.5 px-4 font-medium text-right">Misi Selesai</th>
                <th className="py-3.5 px-4 font-medium text-right">Total XP</th>
                <th className="py-3.5 px-5 font-medium text-right">Profil</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2723] text-sm">
              {students.map((student, idx) => {
                const xp = student.totalXp || student.xp || 0;
                const rankLabel = getStudentRank(xp);
                return (
                  <tr key={student.id} className="hover:bg-[#23211E]/50 transition-colors">
                    <td className="py-4 px-5 font-semibold text-[#A6A096] tabular-nums">
                      #{idx + 1}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        {student.avatarUrl ? (
                          <img
                            src={student.avatarUrl}
                            alt={student.name}
                            width={36}
                            height={36}
                            className="w-9 h-9 object-cover bg-[#23211E] shrink-0"
                          />
                        ) : (
                          <span className="w-9 h-9 bg-[#23211E] text-[#E8A317] text-xs font-bold flex items-center justify-center shrink-0">
                            {getInitials(student.name)}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="font-semibold text-[#F2F2F0] truncate">{student.name}</p>
                          <p className="text-xs text-[#A6A096] truncate max-w-md">{student.role}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-[#D6CFC2]">{rankLabel.name}</td>
                    <td className="py-4 px-4 text-right tabular-nums text-[#D6CFC2]">
                      {student.questsDone || 0}
                    </td>
                    <td className="py-4 px-4 text-right font-bold text-[#E8A317] tabular-nums">
                      {formatXp(xp)}
                    </td>
                    <td className="py-4 px-5 text-right">
                      <Link
                        href={`/profile/${student.id}`}
                        className="inline-block px-3.5 py-1.5 text-xs font-semibold bg-[#23211E] hover:bg-[#F2F2F0] hover:text-[#0E0D0C] text-[#F2F2F0] transition-colors"
                      >
                        Lihat Profil
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
