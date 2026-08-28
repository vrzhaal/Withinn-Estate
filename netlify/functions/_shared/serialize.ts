type Row = Record<string, unknown>

/** Shapes a Postgres row set into the JSON contract `src/types/property.ts` expects. */
export function serializeProperty(
  property: Row,
  images: Row[] = [],
  features: Row[] = [],
  agent: Row | null = null,
) {
  return {
    id: property.id,
    title: property.title,
    slug: property.slug,
    description: property.description,
    price: Number(property.price),
    currency: property.currency,
    location: property.location,
    address: property.address,
    propertyType: property.propertyType,
    status: property.status,
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms,
    landSize: property.landSize,
    buildingSize: property.buildingSize,
    parking: property.parking,
    yearBuilt: property.yearBuilt,
    certificate: property.certificate,
    featured: property.featured,
    latitude: property.latitude,
    longitude: property.longitude,
    whatsappOverride: property.whatsappOverride,
    seoTitle: property.seoTitle,
    seoDescription: property.seoDescription,
    agentId: property.agentId,
    images: [...images]
      .sort((a, b) => Number(a.sortOrder) - Number(b.sortOrder))
      .map((image) => ({
        id: image.id,
        propertyId: image.propertyId,
        imageUrl: image.imageUrl,
        sortOrder: image.sortOrder,
        isFeatured: image.isFeatured,
      })),
    features: features.map((row) => String(row.feature)),
    agent: agent ? serializeAgent(agent) : null,
    createdAt: toIso(property.createdAt),
    updatedAt: toIso(property.updatedAt),
  }
}

export function serializeAgent(agent: Row) {
  return {
    id: agent.id,
    name: agent.name,
    email: agent.email,
    phone: agent.phone,
    whatsapp: agent.whatsapp,
    photoUrl: agent.photoUrl,
    bio: agent.bio,
  }
}

export function toIso(value: unknown): string {
  if (value instanceof Date) return value.toISOString()
  return new Date(String(value)).toISOString()
}
