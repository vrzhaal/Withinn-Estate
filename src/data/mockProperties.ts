import type { Agent, Property } from '@/types/property'

/**
 * Sample portfolio (§35). This is what the public site renders before the
 * database has been seeded, and the payload `POST /api/seed` writes into
 * Postgres. Every image is a stable Unsplash photo id, replaceable per-listing
 * from the admin console.
 */
const IMG = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=80`

export const AGENTS_SEED: Agent[] = [
  {
    id: 1,
    name: 'Ratna Widjaja',
    email: 'ratna@propertyagency.example',
    phone: '+62 812 3456 7890',
    whatsapp: '+62 812 3456 7890',
    photoUrl: IMG('1560250097-0b93528c311a'),
    bio: 'Senior advisor specialising in Seminyak and Canggu villas, 11 years in Bali real estate.'
  },
  {
    id: 2,
    name: 'Dimas Prakoso',
    email: 'dimas@propertyagency.example',
    phone: '+62 813 9988 2211',
    whatsapp: '+62 813 9988 2211',
    photoUrl: IMG('1600180758890-6b94519a8ba6'),
    bio: 'Handles estate and land acquisitions across Uluwatu and Jimbaran with a focus on legal due diligence.'
  }
]

export const MOCK_PROPERTIES: Property[] = [
  {
    id: 1,
    title: 'Luxury Villa Seminyak',
    slug: 'luxury-villa-seminyak',
    description: 'A private four-bedroom compound two minutes from Seminyak\'s beach clubs, built around a 14-metre lap pool and a double-height teak pavilion. Interiors pair volcanic stone with reclaimed ironwood, and the primary suite opens directly onto a walled tropical garden.',
    price: 8500000000,
    currency: 'IDR',
    location: 'Seminyak, Bali, Indonesia',
    address: 'Jl. Petitenget No. 21, Seminyak, Kuta, Badung',
    propertyType: 'villa',
    status: 'published',
    bedrooms: 4,
    bathrooms: 4,
    landSize: 350,
    buildingSize: 280,
    parking: 2,
    yearBuilt: 2019,
    certificate: 'SHM',
    featured: true,
    latitude: -8.6889,
    longitude: 115.1614,
    whatsappOverride: '',
    seoTitle: 'Luxury Villa Seminyak — 4BR Private Pool Villa | Property Agency & Management',
    seoDescription: 'A private 4-bedroom villa in Seminyak, Bali with a 14m lap pool, teak pavilion and walled garden. IDR 8.5B.',
    agentId: 1,
    images: [
      {
        id: 1,
        imageUrl: IMG('1613977257363-707ba9348227'),
        sortOrder: 0,
        isFeatured: true
      },
      {
        id: 2,
        imageUrl: IMG('1600596542815-ffad4c1539a9'),
        sortOrder: 1,
        isFeatured: false
      },
      {
        id: 3,
        imageUrl: IMG('1600585152220-90363fe7e115'),
        sortOrder: 2,
        isFeatured: false
      },
      {
        id: 4,
        imageUrl: IMG('1571003123894-1f0594d2b5d9'),
        sortOrder: 3,
        isFeatured: false
      }
    ],
    features: [
      'pool',
      'garden',
      'smart_home',
      'security',
      'furnished'
    ],
    createdAt: '2026-02-11T09:00:00.000Z',
    updatedAt: '2026-02-11T09:00:00.000Z'
  },
  {
    id: 2,
    title: 'Modern Villa Canggu',
    slug: 'modern-villa-canggu',
    description: 'Board-formed concrete and glass, arranged around a courtyard pool, three blocks from Berawa Beach. Full-height pivot doors dissolve the living room into the garden, and a rooftop deck looks out over the rice terraces to the west.',
    price: 6200000000,
    currency: 'IDR',
    location: 'Canggu, Bali, Indonesia',
    address: 'Jl. Pantai Berawa Gg. Puri Gading, Canggu',
    propertyType: 'villa',
    status: 'published',
    bedrooms: 3,
    bathrooms: 3,
    landSize: 280,
    buildingSize: 210,
    parking: 2,
    yearBuilt: 2021,
    certificate: 'SHM',
    featured: true,
    latitude: -8.6478,
    longitude: 115.1385,
    whatsappOverride: '',
    seoTitle: 'Modern Villa Canggu — 3BR Concrete Villa Near Berawa Beach',
    seoDescription: 'A 3-bedroom concrete-and-glass villa in Canggu with courtyard pool and rooftop deck. IDR 6.2B.',
    agentId: 1,
    images: [
      {
        id: 5,
        imageUrl: IMG('1600607687939-ce8a6c25118c'),
        sortOrder: 0,
        isFeatured: true
      },
      {
        id: 6,
        imageUrl: IMG('1512917774080-9991f1c4c750'),
        sortOrder: 1,
        isFeatured: false
      },
      {
        id: 7,
        imageUrl: IMG('1600566753086-00f18fb6b3ea'),
        sortOrder: 2,
        isFeatured: false
      }
    ],
    features: [
      'pool',
      'smart_home',
      'parking',
      'air_conditioning'
    ],
    createdAt: '2026-02-08T09:00:00.000Z',
    updatedAt: '2026-02-08T09:00:00.000Z'
  },
  {
    id: 3,
    title: 'Ocean View Villa Uluwatu',
    slug: 'ocean-view-villa-uluwatu',
    description: 'Perched on the limestone cliffs above Bingin, this five-bedroom clifftop estate frames uninterrupted Indian Ocean views from every level. A cantilevered infinity pool appears to spill toward the horizon, with a sunken firepit lounge below.',
    price: 14750000000,
    currency: 'IDR',
    location: 'Uluwatu, Bali, Indonesia',
    address: 'Jl. Labuansait, Pecatu, Uluwatu',
    propertyType: 'estate',
    status: 'featured',
    bedrooms: 5,
    bathrooms: 6,
    landSize: 620,
    buildingSize: 410,
    parking: 3,
    yearBuilt: 2022,
    certificate: 'HGB',
    featured: true,
    latitude: -8.8149,
    longitude: 115.1201,
    whatsappOverride: '',
    seoTitle: 'Ocean View Villa Uluwatu — 5BR Clifftop Estate | Property Agency & Management',
    seoDescription: 'A clifftop 5-bedroom estate above Bingin with an infinity pool and full ocean views. IDR 14.75B.',
    agentId: 2,
    images: [
      {
        id: 8,
        imageUrl: IMG('1615529182904-14819c35db37'),
        sortOrder: 0,
        isFeatured: true
      },
      {
        id: 9,
        imageUrl: IMG('1567684014761-b65e2e59b9eb'),
        sortOrder: 1,
        isFeatured: false
      },
      {
        id: 10,
        imageUrl: IMG('1600210492486-724fe5c67fb0'),
        sortOrder: 2,
        isFeatured: false
      },
      {
        id: 11,
        imageUrl: IMG('1600585154526-990dced4db0d'),
        sortOrder: 3,
        isFeatured: false
      }
    ],
    features: [
      'pool',
      'ocean_view',
      'security',
      'smart_home',
      'furnished'
    ],
    createdAt: '2026-01-29T09:00:00.000Z',
    updatedAt: '2026-01-29T09:00:00.000Z'
  },
  {
    id: 4,
    title: 'Tropical Estate Sanur',
    slug: 'tropical-estate-sanur',
    description: 'A walled family estate on Sanur\'s quiet east side, built around a century-old frangipani tree. Two guest pavilions flank the main residence, connected by covered walkways over a koi pond, four hundred metres from the beach promenade.',
    price: 9100000000,
    currency: 'IDR',
    location: 'Sanur, Bali, Indonesia',
    address: 'Jl. Danau Tamblingan, Sanur, Denpasar Selatan',
    propertyType: 'estate',
    status: 'published',
    bedrooms: 5,
    bathrooms: 5,
    landSize: 540,
    buildingSize: 360,
    parking: 3,
    yearBuilt: 2016,
    certificate: 'SHM',
    featured: false,
    latitude: -8.6885,
    longitude: 115.2624,
    whatsappOverride: '',
    seoTitle: 'Tropical Estate Sanur — 5BR Family Compound Near the Beach',
    seoDescription: 'A walled 5-bedroom family estate in Sanur with two guest pavilions and a koi pond. IDR 9.1B.',
    agentId: 2,
    images: [
      {
        id: 12,
        imageUrl: IMG('1600210491892-03d54c0aaf87'),
        sortOrder: 0,
        isFeatured: true
      },
      {
        id: 13,
        imageUrl: IMG('1499793983690-e29da59ef1c2'),
        sortOrder: 1,
        isFeatured: false
      },
      {
        id: 14,
        imageUrl: IMG('1560448204-e02f11c3d0e2'),
        sortOrder: 2,
        isFeatured: false
      }
    ],
    features: [
      'garden',
      'furnished',
      'parking',
      'security'
    ],
    createdAt: '2026-01-22T09:00:00.000Z',
    updatedAt: '2026-01-22T09:00:00.000Z'
  },
  {
    id: 5,
    title: 'Modern Residence Denpasar',
    slug: 'modern-residence-denpasar',
    description: 'A low-maintenance city residence for a young family, ten minutes from Denpasar\'s international schools. Skylights pull light through a double-height stairwell, and a compact plunge pool sits in a screened side garden.',
    price: 3650000000,
    currency: 'IDR',
    location: 'Denpasar, Bali, Indonesia',
    address: 'Jl. Tukad Yeh Aya, Renon, Denpasar',
    propertyType: 'house',
    status: 'published',
    bedrooms: 3,
    bathrooms: 2,
    landSize: 180,
    buildingSize: 165,
    parking: 2,
    yearBuilt: 2020,
    certificate: 'SHM',
    featured: false,
    latitude: -8.6705,
    longitude: 115.2223,
    whatsappOverride: '',
    seoTitle: 'Modern Residence Denpasar — 3BR Family House in Renon',
    seoDescription: 'A 3-bedroom family residence in Renon, Denpasar with a plunge pool and skylit stairwell. IDR 3.65B.',
    agentId: 1,
    images: [
      {
        id: 15,
        imageUrl: IMG('1600573472550-8090b5e0745e'),
        sortOrder: 0,
        isFeatured: true
      },
      {
        id: 16,
        imageUrl: IMG('1600566752355-35792bedcfea'),
        sortOrder: 1,
        isFeatured: false
      }
    ],
    features: [
      'pool',
      'air_conditioning',
      'parking'
    ],
    createdAt: '2026-01-15T09:00:00.000Z',
    updatedAt: '2026-01-15T09:00:00.000Z'
  },
  {
    id: 6,
    title: 'Luxury Apartment Bali',
    slug: 'luxury-apartment-bali',
    description: 'A full-floor residence in a low-density beachfront development, with wraparound glazing over Double Six Beach. Building amenities include a 25-metre infinity pool, a private cinema room and dedicated concierge staff.',
    price: 4950000000,
    currency: 'IDR',
    location: 'Seminyak, Bali, Indonesia',
    address: 'Jl. Camplung Tanduk, Double Six, Seminyak',
    propertyType: 'apartment',
    status: 'published',
    bedrooms: 2,
    bathrooms: 2,
    landSize: 0,
    buildingSize: 140,
    parking: 1,
    yearBuilt: 2023,
    certificate: 'Strata Title',
    featured: true,
    latitude: -8.6905,
    longitude: 115.1673,
    whatsappOverride: '',
    seoTitle: 'Luxury Apartment Bali — Full-Floor Beachfront Residence',
    seoDescription: 'A full-floor 2-bedroom beachfront residence near Double Six Beach with hotel-style amenities. IDR 4.95B.',
    agentId: 2,
    images: [
      {
        id: 17,
        imageUrl: IMG('1600607688969-a5bfcd646154'),
        sortOrder: 0,
        isFeatured: true
      },
      {
        id: 18,
        imageUrl: IMG('1600607688066-890987f18a86'),
        sortOrder: 1,
        isFeatured: false
      }
    ],
    features: [
      'pool',
      'security',
      'furnished',
      'ocean_view'
    ],
    createdAt: '2026-01-09T09:00:00.000Z',
    updatedAt: '2026-01-09T09:00:00.000Z'
  },
  {
    id: 7,
    title: 'Private Estate Jimbaran',
    slug: 'private-estate-jimbaran',
    description: 'A discreet six-bedroom estate above Jimbaran Bay, developed for multi-generational living with three independent wings around a shared central pool terrace and a full staff quarter at the rear of the plot.',
    price: 18300000000,
    currency: 'IDR',
    location: 'Jimbaran, Bali, Indonesia',
    address: 'Jl. Uluwatu, Jimbaran, Kuta Selatan',
    propertyType: 'estate',
    status: 'draft',
    bedrooms: 6,
    bathrooms: 7,
    landSize: 780,
    buildingSize: 520,
    parking: 4,
    yearBuilt: 2018,
    certificate: 'HGB',
    featured: false,
    latitude: -8.7911,
    longitude: 115.1614,
    whatsappOverride: '',
    seoTitle: 'Private Estate Jimbaran — 6BR Multi-Wing Family Compound',
    seoDescription: 'A discreet 6-bedroom multi-generational estate above Jimbaran Bay with staff quarters. IDR 18.3B.',
    agentId: 2,
    images: [
      {
        id: 19,
        imageUrl: IMG('1600047509807-ba8f99d2cdde'),
        sortOrder: 0,
        isFeatured: true
      }
    ],
    features: [
      'pool',
      'security',
      'garden',
      'parking'
    ],
    createdAt: '2026-02-14T09:00:00.000Z',
    updatedAt: '2026-02-14T09:00:00.000Z'
  },
  {
    id: 8,
    title: 'Contemporary Villa Berawa',
    slug: 'contemporary-villa-berawa',
    description: 'A four-bedroom design villa finished in lime-washed plaster and black steel, five minutes\' walk from Berawa\'s café strip. The plan wraps around a black-tiled reflection pool that runs the length of the living pavilion.',
    price: 7400000000,
    currency: 'IDR',
    location: 'Berawa, Bali, Indonesia',
    address: 'Jl. Pantai Berawa, Tibubeneng, Canggu',
    propertyType: 'villa',
    status: 'sold',
    bedrooms: 4,
    bathrooms: 4,
    landSize: 300,
    buildingSize: 240,
    parking: 2,
    yearBuilt: 2022,
    certificate: 'SHM',
    featured: false,
    latitude: -8.6552,
    longitude: 115.1382,
    whatsappOverride: '',
    seoTitle: 'Contemporary Villa Berawa — 4BR Design Villa Near Berawa Beach',
    seoDescription: 'A 4-bedroom lime-plaster and black steel villa in Berawa with a full-length reflection pool. IDR 7.4B.',
    agentId: 1,
    images: [
      {
        id: 20,
        imageUrl: IMG('1600585154340-be6161a56a0c'),
        sortOrder: 0,
        isFeatured: true
      }
    ],
    features: [
      'pool',
      'smart_home',
      'furnished'
    ],
    createdAt: '2025-12-20T09:00:00.000Z',
    updatedAt: '2026-01-30T09:00:00.000Z'
  }
]

/** Joins the seeded agents onto listings the same way the API's hydrate step does. */
export function attachAgents(list: Property[]): Property[] {
  return list.map((property) => ({
    ...property,
    agent: AGENTS_SEED.find((agent) => agent.id === property.agentId) ?? null,
  }))
}
