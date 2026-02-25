'use server';

import { randomUUID } from 'crypto';
import { eq, and, desc } from 'drizzle-orm';
import { db } from '@/db/client';
import { 
  locations, 
  locationRaces, 
  locationCreatures, 
  locationFactions 
} from '@/db/schema';
import { getSessionUser } from '@/server/session';
import { getWorldById } from '../actions';

// Types
export type Location = typeof locations.$inferSelect;
export type LocationInsert = typeof locations.$inferInsert;

/**
 * Get all locations for a world
 */
export async function getLocationsByWorld(worldId: string) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify world ownership
  await getWorldById(worldId);

  const results = await db
    .select()
    .from(locations)
    .where(eq(locations.worldId, worldId))
    .orderBy(desc(locations.createdAt));

  return results;
}

/**
 * Get location hierarchy for a world (returns tree structure)
 */
export async function getLocationHierarchy(worldId: string) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify world ownership
  await getWorldById(worldId);

  const allLocations = await db
    .select()
    .from(locations)
    .where(eq(locations.worldId, worldId));

  // Build hierarchy
  const locationMap = new Map(allLocations.map(loc => [loc.id, { ...loc, children: [] as any[] }]));
  const roots: any[] = [];

  allLocations.forEach(loc => {
    const node = locationMap.get(loc.id);
    if (loc.parentLocationId) {
      const parent = locationMap.get(loc.parentLocationId);
      if (parent) {
        parent.children.push(node);
      }
    } else {
      roots.push(node);
    }
  });

  return roots;
}

/**
 * Get a single location by ID
 */
export async function getLocationById(locationId: string) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  const [location] = await db
    .select()
    .from(locations)
    .where(eq(locations.id, locationId))
    .limit(1);

  if (!location) {
    throw new Error('Location not found');
  }

  // Verify world ownership
  await getWorldById(location.worldId);

  return location;
}

/**
 * Create a new location
 */
export async function createLocation(data: {
  worldId: string;
  parentLocationId?: string;
  name: string;
  locationType: string;
  description?: string;
  population?: number;
  climate?: string;
  resources?: string;
  coordinates?: string;
}) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify world ownership
  await getWorldById(data.worldId);

  const [newLocation] = await db
    .insert(locations)
    .values({
      id: randomUUID(),
      worldId: data.worldId,
      parentLocationId: data.parentLocationId,
      name: data.name,
      locationType: data.locationType,
      description: data.description,
      population: data.population,
      climate: data.climate,
      resources: data.resources,
      coordinates: data.coordinates,
      isPublished: false,
    })
    .returning();

  return newLocation;
}

/**
 * Update a location
 */
export async function updateLocation(
  locationId: string,
  data: Partial<{
    name: string;
    locationType: string;
    description: string;
    population: number;
    climate: string;
    resources: string;
    coordinates: string;
    parentLocationId: string;
  }>
) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify ownership
  await getLocationById(locationId);

  const [updated] = await db
    .update(locations)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(locations.id, locationId))
    .returning();

  return updated;
}

/**
 * Delete a location
 */
export async function deleteLocation(locationId: string) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify ownership
  await getLocationById(locationId);

  await db
    .delete(locations)
    .where(eq(locations.id, locationId));

  return { success: true };
}

/**
 * Assign a race to a location
 */
export async function assignRaceToLocation(
  locationId: string,
  raceId: string,
  populationPercentage?: number,
  notes?: string
) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify ownership
  await getLocationById(locationId);

  const [assignment] = await db
    .insert(locationRaces)
    .values({
      id: randomUUID(),
      locationId,
      raceId,
      populationPercentage,
      notes,
    })
    .returning();

  return assignment;
}

/**
 * Remove a race from a location
 */
export async function removeRaceFromLocation(assignmentId: string) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  await db
    .delete(locationRaces)
    .where(eq(locationRaces.id, assignmentId));

  return { success: true };
}

/**
 * Get all races assigned to a location
 */
export async function getLocationRaces(locationId: string) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify ownership
  await getLocationById(locationId);

  const races = await db
    .select()
    .from(locationRaces)
    .where(eq(locationRaces.locationId, locationId));

  return races;
}

/**
 * Assign a creature to a location
 */
export async function assignCreatureToLocation(
  locationId: string,
  creatureId: string,
  rarity?: string,
  notes?: string
) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify ownership
  await getLocationById(locationId);

  const [assignment] = await db
    .insert(locationCreatures)
    .values({
      id: randomUUID(),
      locationId,
      creatureId,
      rarity,
      notes,
    })
    .returning();

  return assignment;
}

/**
 * Remove a creature from a location
 */
export async function removeCreatureFromLocation(assignmentId: string) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  await db
    .delete(locationCreatures)
    .where(eq(locationCreatures.id, assignmentId));

  return { success: true };
}

/**
 * Get all creatures assigned to a location
 */
export async function getLocationCreatures(locationId: string) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify ownership
  await getLocationById(locationId);

  const creatures = await db
    .select()
    .from(locationCreatures)
    .where(eq(locationCreatures.locationId, locationId));

  return creatures;
}

/**
 * Assign a faction to a location
 */
export async function assignFactionToLocation(
  locationId: string,
  factionId: string,
  influenceLevel?: number,
  notes?: string
) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify ownership
  await getLocationById(locationId);

  const [assignment] = await db
    .insert(locationFactions)
    .values({
      id: randomUUID(),
      locationId,
      factionId,
      influenceLevel,
      notes,
    })
    .returning();

  return assignment;
}

/**
 * Remove a faction from a location
 */
export async function removeFactionFromLocation(assignmentId: string) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  await db
    .delete(locationFactions)
    .where(eq(locationFactions.id, assignmentId));

  return { success: true };
}

/**
 * Get all factions assigned to a location
 */
export async function getLocationFactions(locationId: string) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify ownership
  await getLocationById(locationId);

  const factions = await db
    .select()
    .from(locationFactions)
    .where(eq(locationFactions.locationId, locationId));

  return factions;
}
