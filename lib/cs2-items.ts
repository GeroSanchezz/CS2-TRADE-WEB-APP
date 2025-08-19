import { CS2Item, SpecialItem } from './types'

// Items especiales personalizados
export const SPECIAL_ITEMS: SpecialItem[] = [
  {
    id: 'real_money',
    name: 'Real Money',
    image: '/images/special/real-money.png',
    type: 'special',
    category: 'money'
  },
  {
    id: 'any_offer',
    name: 'Any Offer',
    image: '/images/special/any-offer.png',
    type: 'special',
    category: 'any_offer'
  },
  {
    id: 'any_knife',
    name: 'Any Knife',
    image: '/images/special/any-knife.png',
    type: 'special',
    category: 'any_knife'
  },
  {
    id: 'any_gloves',
    name: 'Any Gloves',
    image: '/images/special/any-gloves.png',
    type: 'special',
    category: 'any_gloves'
  },
  {
    id: 'any_key',
    name: 'Any Key',
    image: '/images/special/any-key.png',
    type: 'special',
    category: 'any_key'
  }
]

// Items populares de CS2
export const POPULAR_CS2_ITEMS: CS2Item[] = [
  // Knives
  {
    id: 'karambit_doppler',
    name: '★ Karambit | Doppler',
    market_name: '★ Karambit | Doppler (Factory New)',
    image: 'https://community.cloudflare.steamstatic.com/economy/image/-9a81dlWLwJ2UUGcVs_nsVtzdOEdtWwKGZZLQHTxDZ7I56KU0Zwwo4NUX4oFJZEHLbXH5ApeO4YmlhxYQknCRvCo04DEVlxkKgpovbSsLQJf2PLacDBA5ciJlY20k_PkP6_ummJW4NE_0uvE9NWt2wDi_UNpYmGhJNfGdlRrNQ7T_FDrw-_ng5Pu75iY1zI97d2vRCM',
    type: 'knife',
    rarity: 'Covert',
    category: 'knife',
    popular: true
  },
  {
    id: 'ak47_redline',
    name: 'AK-47 | Redline',
    market_name: 'AK-47 | Redline (Field-Tested)',
    image: 'https://community.cloudflare.steamstatic.com/economy/image/-9a81dlWLwJ2UUGcVs_nsVtzdOEdtWwKGZZLQHTxDZ7I56KU0Zwwo4NUX4oFJZEHLbXH5ApeO4YmlhxYQknCRvCo04DEVlxkKgpot7HxfDhjxszJemkV09-5lpKKqPrxN7LEmyVQ7MEpiLuSrYmkjVHs-UVpNWz7JNKRdlI2aV3V_1K9kOjxxcjr',
    type: 'weapon',
    rarity: 'Classified',
    category: 'weapon',
    popular: true
  },
  {
    id: 'awp_dragon_lore',
    name: 'AWP | Dragon Lore',
    market_name: 'AWP | Dragon Lore (Field-Tested)',
    image: 'https://community.cloudflare.steamstatic.com/economy/image/-9a81dlWLwJ2UUGcVs_nsVtzdOEdtWwKGZZLQHTxDZ7I56KU0Zwwo4NUX4oFJZEHLbXH5ApeO4YmlhxYQknCRvCo04DEVlxkKgpot621FAR17PLfYQJD_9W7m5a0mvLwOq7c2m8DuMQh3L2Qo9-g2wXg_0Y4YmGhJNKVcwE_aV_U-lK4wOjxxcjr',
    type: 'weapon',
    rarity: 'Covert',
    category: 'weapon',
    popular: true
  },
  // Gloves
  {
    id: 'gloves_crimson_kimono',
    name: '★ Hand Wraps | Crimson Kimono',
    market_name: '★ Hand Wraps | Crimson Kimono (Field-Tested)',
    image: 'https://community.cloudflare.steamstatic.com/economy/image/-9a81dlWLwJ2UUGcVs_nsVtzdOEdtWwKGZZLQHTxDZ7I56KU0Zwwo4NUX4oFJZEHLbXH5ApeO4YmlhxYQknCRvCo04DEVlxkKgpovbSsLQJfwObaZzRU7dCJlo-cnvLLPr7Vn35cppMh2rrEpI2t2VHj_0VuYjz7cNKVcwE_aV_U-lK4wOjxxcjr',
    type: 'gloves',
    rarity: 'Extraordinary',
    category: 'gloves',
    popular: true
  },
  // Keys
  {
    id: 'chroma_3_case_key',
    name: 'Chroma 3 Case Key',
    market_name: 'Chroma 3 Case Key',
    image: 'https://community.cloudflare.steamstatic.com/economy/image/-9a81dlWLwJ2UUGcVs_nsVtzdOEdtWwKGZZLQHTxDZ7I56KU0Zwwo4NUX4oFJZEHLbXH5ApeO4YmlhxYQknCRvCo04DEVlxkKgpou-6kejhz2v_Nfz5H_uO-jb-Gw_alDLPUl31IppJy2rrE8I-t2wDi_UVpYmGhJNKVcwE_aV_U-lK4wOjxxcjr',
    type: 'key',
    rarity: 'Base Grade',
    category: 'key',
    popular: true
  }
]

/**
 * Busca items de CS2 por nombre
 */
export function searchCS2Items(query: string): CS2Item[] {
  if (!query.trim()) return POPULAR_CS2_ITEMS

  const searchTerm = query.toLowerCase()
  return POPULAR_CS2_ITEMS.filter(item => 
    item.name.toLowerCase().includes(searchTerm) ||
    item.market_name.toLowerCase().includes(searchTerm) ||
    item.category.toLowerCase().includes(searchTerm)
  )
}

/**
 * Obtiene items por categoría
 */
export function getItemsByCategory(category: string): CS2Item[] {
  return POPULAR_CS2_ITEMS.filter(item => item.category === category)
}

/**
 * Obtiene todos los items disponibles (CS2 + especiales)
 */
export function getAllAvailableItems(): (CS2Item | SpecialItem)[] {
  return [...SPECIAL_ITEMS, ...POPULAR_CS2_ITEMS]
}
