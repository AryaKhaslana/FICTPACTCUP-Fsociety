"use client";

import React, { useState } from 'react';
import QuestCard from './QuestCard';
import Link from 'next/link';

// Kamu bisa menambahkan font Pixel di index.html atau via CDN di CSS
// @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap');

export default function FeatureSection() {
  const [activeCategory, setActiveCategory] = useState("Popular");
  const [searchQuery, setSearchQuery] = useState("");

  const allQuests = [
    {
      title: "Desain Logo & Kemasan Kopium",
      description: "Bantu kami membuat identitas visual dan label cup dengan nuansa hangat dan modern.",
      company: "Kedai Kopi Kopium",
      categories: ["UI/UX", "Design"],
      group: "Design UI/UX",
      xp: "500",
      stars: 3,
      image: "/photos/kopium-cafe.jpg"
    },
    {
      title: "Website Menu Ayam Geprek Noelle",
      description: "Buat landing page menu lengkap beserta tombol pesan WhatsApp yang ramah HP.",
      company: "Ayam Geprek Noelle",
      categories: ["Web", "Design"],
      group: "Web Dev",
      xp: "1500",
      stars: 4,
      image: "/ayam-geprek.jpg"
    },
    {
      title: "Rebranding Stiker Gerobak Nasgor",
      description: "Perbarui visual gerobak dan daftar menu agar lebih menarik perhatian pelanggan muda.",
      company: "Nasgor Mas Ambas",
      categories: ["Design", "Branding"],
      group: "Design UI/UX",
      xp: "750",
      stars: 3,
      image: "/photos/kuliner-umkm.jpg"
    },
    {
      title: "Video Reels Promo Bakso Solo",
      description: "Edit video vertikal 30 detik dari footage dapur untuk kebutuhan Instagram Reels.",
      company: "Bakso Solo Haji Makmur",
      categories: ["Editing", "Video"],
      group: "Popular",
      xp: "1000",
      stars: 4,
      image: "/photos/video-craft.jpg"
    },
    {
      title: "Katalog Digital Sablon Studio",
      description: "Rancang tampilan katalog produk sablon dan estimasi harga berbasis web.",
      company: "Sablon Karya SMK",
      categories: ["Web", "UI/UX"],
      group: "Web Dev",
      xp: "2000",
      stars: 5,
      image: "/photos/smk-studio.jpg"
    },
    {
      title: "Banner Promo Akhir Pekan Kafe",
      description: "Siapkan 3 desain feed Instagram dan banner kasir untuk promo paket kopi sore.",
      company: "Kedai Kopi Galagher",
      categories: ["Design", "Social"],
      group: "Design UI/UX",
      xp: "500",
      stars: 3,
      image: "/photos/kopium-cafe.jpg"
    }
  ];

  const filterCategories = ["Popular", "Design UI/UX", "Web Dev"];

  const filteredQuests = allQuests.filter((q) => {
    const matchCategory = activeCategory === "Popular" || q.group === activeCategory;
    const term = searchQuery.trim().toLowerCase();
    const matchSearch =
      !term ||
      q.title.toLowerCase().includes(term) ||
      q.company.toLowerCase().includes(term) ||
      q.description.toLowerCase().includes(term);
    return matchCategory && matchSearch;
  });

  return (
    <div className="min-h-screen bg-[#020617] text-white px-4 py-16 font-sans">
      <div className="max-w-6xl mx-auto">
        
        {/* Title Section */}
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-normal mb-6 tracking-widest text-white uppercase" 
              style={{ fontFamily: "'Press Start 2P', cursive, system-ui" }}>
            Quest UMKM
          </h1>
          <p className="text-gray-300 font-poppins text-sm md:text-lg max-w-3xl mx-auto leading-relaxed">
            Pilih misimu, pahlawan! Bantu selesaikan masalah UMKM lokal dan kumpulkan XP sebanyak-banyaknya
          </p>
        </div>

        {/* Search & Filter Section */}
        <div className="flex flex-wrap justify-center items-center gap-4 mb-14 font-poppins">
          <div className="relative group">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-[#F59E0B]">
              🔍
            </span>
            <input 
              type="text" 
              placeholder="Search..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border border-[#F59E0B] rounded-full pl-11 pr-6 py-2.5 text-sm w-64 focus:outline-none focus:border-[#F59E0B] focus:ring-1 focus:ring-[#F59E0B] transition-all"
            />
          </div>
          
          <div className="hidden md:block w-[1.5px] h-8 bg-gray-700 mx-2"></div>

          {/* 🔥 2. Tombol Kategori Dinamis 🔥 */}
          {filterCategories.map((filter) => (
            <button 
              key={filter} 
              onClick={() => setActiveCategory(filter)} // Set state pas diklik
              className={`px-7 py-2.5 rounded-full border border-[#F59E0B] text-sm font-medium transition-all duration-300 ${
                activeCategory === filter
                  ? "bg-[#F59E0B] text-black shadow-[0_0_10px_rgba(245,158,11,0.3)]" // Kalau Aktif: Background Oren, Teks Putih
                  : "bg-transparent text-gray-300 hover:bg-[#F59E0B] hover:text-black" // Kalau Pasif: Tembus pandang, di-hover jadi Oren
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {filteredQuests.length > 0 ? (
            filteredQuests.map((quest, idx) => (
              <QuestCard key={idx} {...quest} />
            ))
          ) : (
            <div className="col-span-full text-center py-12 text-gray-400">
              Misi tidak ditemukan untuk kata kunci tersebut.
            </div>
          )}
        </div>

        {/* Footer Button */}
        <div className="flex justify-center">
          <Link 
            href="/quest" 
            className="bg-[#F59E0B] text-xl hover:bg-[#D97706] text-[#020617] font-pixellari py-3.5 px-10 rounded-xl flex items-center gap-3 transition-transform active:scale-95 shadow-lg shadow-[#F59E0B]/20"
          >
            Jelajahi selengkapnya 
            <span className="text-xl">›</span>
          </Link>
        </div>
        
      </div>
    </div>
  );
};