'use server';

import { randomUUID } from 'crypto';
import { eq, and, desc, or } from 'drizzle-orm';
import { db } from '@/db/client';
import { factions, factionRelationships } from '@/db/schema';
import { getSessionUser } from '@/server/session';
import { getWorldById } from '../actions';

// Types
export type Faction = typeof factions.$inferSelect;
export type FactionInsert = typeof factions.$inferInsert;
export type FactionRelationship = typeof factionRelationships.$inferSelect;

/**
 * Get all factions for a world
 */
export async function getFactionsByWorld(worldId: string) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify world ownership
  await getWorldById(worldId);

  const results = await db
    .select()
    .from(factions)
    .where(eq(factions.worldId, worldId))
    .orderBy(desc(factions.createdAt));

  return results;
}

/**
 * Get a single faction by ID
 */
export async function getFactionById(factionId: string) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  const [faction] = await db
    .select()
    .from(factions)
    .where(and(
      eq(factions.id, factionId),
      eq(factions.createdBy, user.id)
    ))
    .limit(1);

  if (!faction) {
    throw new Error('Faction not found');
  }

  return faction;
}

/**
 * Create a new faction
 */
export async function createFaction(data: {
  worldId: string;
  name: string;
  factionType?: string;
  description?: string;
  goals?: string;
  resources?: string;
  size?: string;
  powerLevel?: number;
}) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify world ownership
  await getWorldById(data.worldId);

  const [newFaction] = await db
    .insert(factions)
    .values({
      id: randomUUID(),
      worldId: data.worldId,
      createdBy: user.id,
      name: data.name,
      factionType: data.factionType,
      description: data.description,
      goals: data.goals,
      resources: data.resources,
      size: data.size,
      powerLevel: data.powerLevel,
      isFree: false,
      isPublished: false,
    })
    .returning();

  return newFaction;
}

/**
 * Update a faction
 */
export async function updateFaction(
  factionId: string,
  data: Partial<{
    name: string;
    factionType: string;
    description: string;
    goals: string;
    resources: string;
    size: string;
    powerLevel: number;
  }>
) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify ownership
  await getFactionById(factionId);

  const [updated] = await db
    .update(factions)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(factions.id, factionId))
    .returning();

  return updated;
}

/**
 * Delete a faction
 */
export async function deleteFaction(factionId: string) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify ownership
  await getFactionById(factionId);

  await db
    .delete(factions)
    .where(eq(factions.id, factionId));

  return { success: true };
}

/**
 * Create a relationship between two factions
 */
export async function createFactionRelationship(data: {
  factionId: string;
  relatedFactionId: string;
  relationshipType?: string;
  strength?: number;
  notes?: string;
}) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify both factions are owned by user
  await getFactionById(data.factionId);
  await getFactionById(data.relatedFactionId);

  const [relationship] = await db
    .insert(factionRelationships)
    .values({
      id: randomUUID(),
      factionId: data.factionId,
      relatedFactionId: data.relatedFactionId,
      relationshipType: data.relationshipType,
      strength: data.strength,
      notes: data.notes,
    })
    .returning();

  return relationship;
}

/**
 * Update a faction relationship
 */
export async function updateFactionRelationship(
  relationshipId: string,
  data: Partial<{
    relationshipType: string;
    strength: number;
    notes: string;
  }>
) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  const [updated] = await db
    .update(factionRelationships)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(factionRelationships.id, relationshipId))
    .returning();

  return updated;
}

/**
 * Delete a faction relationship
 */
export async function deleteFactionRelationship(relationshipId: string) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  await db
    .delete(factionRelationships)
    .where(eq(factionRelationships.id, relationshipId));

  return { success: true };
}

/**
 * Get all relationships for a faction
 */
export async function getFactionRelationships(factionId: string) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify ownership
  await getFactionById(factionId);

  // Get relationships where this faction is either the source or target
  const relationships = await db
    .select()
    .from(factionRelationships)
    .where(
      or(
        eq(factionRelationships.factionId, factionId),
        eq(factionRelationships.relatedFactionId, factionId)
      )
    );

  return relationships;
}

/**
 * Get all relationships in a world (for relationship matrix view)
 */
export async function getWorldFactionRelationships(worldId: string) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify world ownership
  await getWorldById(worldId);

  // Get all factions in the world
  const worldFactions = await getFactionsByWorld(worldId);
  const factionIds = worldFactions.map(f => f.id);

  if (factionIds.length === 0) {
    return [];
  }

  // Get all relationships between these factions
  const relationships = await db
    .select()
    .from(factionRelationships)
    .where(
      or(
        ...factionIds.flatMap(id => [
          eq(factionRelationships.factionId, id),
          eq(factionRelationships.relatedFactionId, id)
        ])
      )
    );

  return relationships;
}
