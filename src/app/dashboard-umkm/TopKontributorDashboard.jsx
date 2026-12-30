import React from 'react';
import Link from 'next/link';

export default function TopKontributorDashboard({ students = [] }) {
  return (
    <div className="w-full flex flex-col gap-4 mt-6 md:mt-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-pixellari font-bold text-white flex items-center gap-3">
            Rekomendasi Siswa Untuk Mu
          </h2>
        </div>

        <Link
          href="/dashboard-umkm/eksplor-siswa"
          className="bg-[#FFB800] hover:bg-[#E6A600] text-black text-sm font-bold py-1.5 px-4 rounded-md transition-all shadow-[0_4px_0_0_#996E00] hover:shadow-[0_2px_0_0_#996E00] hover:translate-y-1 active:translate-y-2 active:shadow-none"
        >
          Lihat Semua
        </Link>
      </div>

      <div className="w-full bg-[#11131A] rounded-2xl border border-gray-800 p-6 md:p-8 shadow-[0_0_20px_rgba(0,0,0,0.5)]">
        {students.length === 0 ? (
          <p className="text-center text-gray-400 text-sm py-6">
            Belum ada data siswa yang tersedia saat ini.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {students.map((siswa, index) => (
              <Link
                href={`/profile/${siswa.id}`}
                key={siswa.id}
                className="group bg-[#1A1D26] border border-gray-800 hover:border-[#F59E0B]/50 rounded-xl p-4 flex flex-col gap-3 transition-all duration-300 cursor-pointer hover:shadow-lg"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-gray-500 font-pixel text-sm w-6 text-center group-hover:text-[#F59E0B] transition-colors shrink-0">
                    #{index + 1}
                  </span>

                  <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-gray-600 group-hover:border-[#F59E0B] transition-colors bg-gray-800 shrink-0">
                    <img
                      src={siswa.avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${siswa.name}`}
                      alt={siswa.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex flex-col min-w-0 flex-1">
                    <h3 className="font-bold text-white text-sm md:text-base truncate">{siswa.name}</h3>
                    <p className="text-[11px] text-gray-400 truncate">{siswa.role || 'Siswa SMK'}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-gray-800/80">
                  <span className="text-[11px] text-gray-400 font-medium">
                    {siswa.totalMisi || 0} Misi Selesai
                  </span>
                  <span className="bg-black/50 px-2.5 py-1 rounded-lg font-black text-[#F59E0B] text-xs shadow-inner border border-gray-800 tabular-nums whitespace-nowrap">
                    +{siswa.xp || 0} XP
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
