// Maps each quest category or business domain to real local photographs in /public

const LOCAL_COVERS = {
  kopi: '/kopiumbg.png',
  nasgor: '/nasgorbg.png',
  bakso: '/foto-bakso.png',
  geprek: '/ayam-geprek.jpg',
  studio: '/ditabg.png',
  fallback: '/kopiumbg.png',
};

export function getQuestCoverImage(quest = {}) {
  if (quest.image && typeof quest.image === 'string' && quest.image.startsWith('/')) {
    return quest.image;
  }
  const haystack = `${quest.title || ''} ${quest.company || ''} ${quest.creator?.username || ''} ${quest.category?.name || quest.category || ''}`.toLowerCase();

  if (haystack.includes('geprek') || haystack.includes('ayam') || haystack.includes('sambal')) {
    return LOCAL_COVERS.geprek;
  }
  if (haystack.includes('sablon') || haystack.includes('studio') || haystack.includes('katalog') || haystack.includes('web')) {
    return LOCAL_COVERS.studio;
  }
  if (haystack.includes('bakso') || haystack.includes('mie')) {
    return LOCAL_COVERS.bakso;
  }
  if (haystack.includes('nasgor') || haystack.includes('nasi') || haystack.includes('gerobak') || haystack.includes('warung')) {
    return LOCAL_COVERS.nasgor;
  }
  if (haystack.includes('kopi') || haystack.includes('kopium') || haystack.includes('kafe') || haystack.includes('cold brew')) {
    return LOCAL_COVERS.kopi;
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
