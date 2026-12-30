import React from 'react';
import Link from 'next/link';

export default function EksplorSiswaPage({ students = [] }) {
  const top3Raw = students.slice(0, 3);
  const topStudents = [
    top3Raw[1] || null,
    top3Raw[0] || null,
    top3Raw[2] || null,
  ];
  const otherStudents = students.slice(3);

  return (
    <main className="min-h-screen font-poppins text-white pb-20 bg-[#05050A] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#1A1F35] via-[#05050A] to-[#000000]">
      <div className="max-w-6xl mx-auto px-4 pt-4 mb-12">
        <h1 className="text-3xl md:text-5xl font-pixel text-center mb-4 tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400">
          EKSPLOR PAHLAWAN
        </h1>
        <p className="text-center text-gray-400 mb-8">
          Temukan talenta siswa terbaik untuk menyelesaikan misi bisnismu.
        </p>
      </div>

      <div className="max-w-5xl mx-auto px-4 relative">
        <div className="bg-[#0A0D14]/60 backdrop-blur-xl border border-gray-800 rounded-[2rem] p-6 md:p-12 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
          {/* TOP 3 */}
          <div className="flex flex-col md:flex-row justify-center items-end gap-6 mb-16 mt-8">
            {/* #2 */}
            <div className="relative flex flex-col items-center bg-gradient-to-t from-[#11131A] to-transparent p-6 rounded-2xl border-b-4 border-gray-400 w-full md:w-64 opacity-90 transition-transform hover:-translate-y-2">
              <div className="absolute -top-4 -left-4 w-10 h-10 bg-gray-600 rounded-full border-2 border-gray-400 flex items-center justify-center font-pixel text-lg font-bold shadow-lg z-20">#2</div>
              <div className="w-20 h-20 bg-gray-800 rounded-full mb-4 border-2 border-gray-400 overflow-hidden">
                <img
                  src={topStudents[0]?.avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${topStudents[0]?.name || 'Kosong'}`}
                  alt="Juara 2"
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="font-bold text-lg line-clamp-1">{topStudents[0]?.name || 'Belum Ada'}</h3>
              <p className="text-xs text-gray-400 mb-2 line-clamp-1">{topStudents[0]?.role || '-'}</p>
              <span className="text-gray-300 font-pixel text-sm tabular-nums">{topStudents[0]?.xp || 0} XP</span>
            </div>

            {/* #1 */}
            <div className="relative flex flex-col items-center bg-gradient-to-t from-[#1A1105] to-transparent p-8 rounded-2xl border-b-4 border-[#F59E0B] w-full md:w-72 z-10 transition-transform hover:-translate-y-2 shadow-[0_-10px_40px_rgba(245,158,11,0.15)]">
              <div className="absolute -top-6 -left-6 w-14 h-14 bg-[#F59E0B] text-white rounded-full border-4 border-[#1A1105] flex items-center justify-center font-pixel text-2xl font-bold shadow-xl z-20">#1</div>
              <div className="absolute -top-6 bg-[#F59E0B] text-black text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest shadow-lg">Top Talent</div>
              <div className="w-28 h-28 bg-gray-900 rounded-full mb-4 border-4 border-[#F59E0B] overflow-hidden shadow-[0_0_25px_rgba(245,158,11,0.6)]">
                <img
                  src={topStudents[1]?.avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${topStudents[1]?.name || 'Kosong'}`}
                  alt="Juara 1"
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="font-bold text-2xl text-[#F59E0B] line-clamp-1">{topStudents[1]?.name || 'Belum Ada'}</h3>
              <p className="text-sm text-gray-400 mb-2 line-clamp-1">{topStudents[1]?.role || '-'}</p>
              <span className="text-yellow-500 font-pixel text-lg tabular-nums">{topStudents[1]?.xp || 0} XP</span>
            </div>

            {/* #3 */}
            <div className="relative flex flex-col items-center bg-gradient-to-t from-[#1A1311] to-transparent p-6 rounded-2xl border-b-4 border-[#D97706] w-full md:w-64 opacity-90 transition-transform hover:-translate-y-2">
              <div className="absolute -top-4 -right-4 w-10 h-10 bg-[#D97706] text-white rounded-full border-2 border-[#1A1311] flex items-center justify-center font-pixel text-lg font-bold shadow-lg z-20">#3</div>
              <div className="w-20 h-20 bg-gray-800 rounded-full mb-4 border-2 border-[#D97706] overflow-hidden">
                <img
                  src={topStudents[2]?.avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${topStudents[2]?.name || 'Kosong'}`}
                  alt="Juara 3"
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="font-bold text-lg line-clamp-1">{topStudents[2]?.name || 'Belum Ada'}</h3>
              <p className="text-xs text-gray-400 mb-2 line-clamp-1">{topStudents[2]?.role || '-'}</p>
              <span className="text-orange-400 font-pixel text-sm tabular-nums">{topStudents[2]?.xp || 0} XP</span>
            </div>
          </div>

          <div className="w-full h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent mb-10"></div>

          <div className="flex flex-col gap-4">
            <h4 className="text-gray-400 text-sm font-bold uppercase tracking-widest mb-2 pl-2">Pahlawan Lainnya</h4>
            {otherStudents.length === 0 ? (
              <p className="text-center text-gray-500 text-sm py-8">Belum ada pahlawan lain yang terdaftar.</p>
            ) : (
              otherStudents.map((student, index) => (
                <div key={student.id} className="group bg-[#11131A]/50 border border-gray-800 hover:border-[#F59E0B]/50 rounded-2xl p-4 flex items-center justify-between transition-all hover:scale-[1.01]">
                  <div className="flex items-center gap-4 md:gap-6 min-w-0">
                    <span className="text-gray-600 font-pixel text-lg md:text-xl w-8 text-center shrink-0">#{index + 4}</span>
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-10 h-10 md:w-12 md:h-12 rounded-full overflow-hidden bg-gray-800 border-2 border-gray-700 group-hover:border-[#F59E0B] transition-colors shrink-0">
                        <img
                          src={student.avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${student.name}`}
                          alt={student.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex flex-col justify-center min-w-0">
                        <h4 className="font-bold text-white group-hover:text-[#F59E0B] transition-colors text-sm md:text-base line-clamp-1">{student.name}</h4>
                        <p className="text-[10px] md:text-xs text-gray-500 line-clamp-1">{student.role}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 md:gap-6 shrink-0">
                    <span className="text-gray-400 font-pixel text-xs md:text-sm whitespace-nowrap tabular-nums">{student.xp} XP</span>
                    <Link
                      href={`/profile/${student.id}`}
                      className="bg-[#1A1D26] hover:bg-[#F59E0B] hover:text-black text-gray-300 px-3 md:px-4 py-2 rounded-lg text-xs md:text-sm font-bold transition-colors shadow-md whitespace-nowrap"
                    >
                      Lihat Profil
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
