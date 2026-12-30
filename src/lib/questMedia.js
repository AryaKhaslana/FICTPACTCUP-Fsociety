// Maps each quest category or business domain to crisp 4:3 local photographs in /public

const LOCAL_COVERS = {
  kopi: '/photos/kopium-cafe.jpg',
  nasgor: '/photos/kuliner-umkm.jpg',
  bakso: '/photos/video-craft.jpg',
  geprek: '/ayam-geprek.jpg',
  studio: '/photos/smk-studio.jpg',
  fallback: '/photos/kopium-cafe.jpg',
};

export function getQuestCoverImage(quest = {}) {
  if (quest.image && typeof quest.image === 'string' && quest.image.startsWith('/')) {
    return quest.image;
  }
  const haystack = `${quest.title || ''} ${quest.company || ''} ${quest.creator?.username || ''} ${quest.category?.name || quest.category || ''}`.toLowerCase();

  if (haystack.includes('geprek') || haystack.includes('ayam') || haystack.includes('sambal')) {
    return LOCAL_COVERS.geprek;
  }
  if (haystack.includes('sablon') || haystack.includes('studio') || haystack.includes('katalog') || haystack.includes('web') || haystack.includes('kalkulator')) {
    return LOCAL_COVERS.studio;
  }
  if (haystack.includes('video') || haystack.includes('reels') || haystack.includes('bakso') || haystack.includes('mie')) {
    return LOCAL_COVERS.bakso;
  }
  if (haystack.includes('kopi') || haystack.includes('cold brew') || haystack.includes('brew') || haystack.includes('kopium') || haystack.includes('kafe')) {
    return LOCAL_COVERS.kopi;
  }
  if (haystack.includes('nasgor') || haystack.includes('nasi') || haystack.includes('gerobak') || haystack.includes('warung') || haystack.includes('kemasan') || haystack.includes('stiker')) {
    return LOCAL_COVERS.nasgor;
  }
  return LOCAL_COVERS.fallback;
}

export function getInitials(name = 'XP') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'XP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function formatXp(value) {
  const num = Number(value) || 0;
  return `${num.toLocaleString('id-ID')} XP`;
}

export function getStudentRank(xp) {
  const num = Number(xp) || 0;
  if (num >= 6000) return { name: 'Gold', nextTarget: null };
  if (num >= 3000) return { name: 'Silver', nextTarget: 6000 };
  return { name: 'Bronze', nextTarget: 3000 };
}
