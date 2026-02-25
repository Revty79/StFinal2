'use server';

import { randomUUID } from 'crypto';
import { eq, and, desc } from 'drizzle-orm';
import { db } from '@/db/client';
import { worlds, worldMagicSystems, worldCalendars } from '@/db/schema';
import { getSessionUser } from '@/server/session';

// Types
export type World = typeof worlds.$inferSelect;
export type WorldInsert = typeof worlds.$inferInsert;

/**
 * Get all worlds created by the current user
 */
export async function getWorlds() {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  const results = await db
    .select()
    .from(worlds)
    .where(eq(worlds.createdBy, user.id))
    .orderBy(desc(worlds.updatedAt));

  return results;
}

/**
 * Get a single world by ID (with authorization check)
 */
export async function getWorldById(worldId: string) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  const [world] = await db
    .select()
    .from(worlds)
    .where(and(
      eq(worlds.id, worldId),
      eq(worlds.createdBy, user.id)
    ))
    .limit(1);

  if (!world) {
    throw new Error('World not found');
  }

  return world;
}

/**
 * Create a new world
 */
export async function createWorld(data: {
  name: string;
  tagline?: string;
  description?: string;
  cosmology?: any;
  physicsRules?: string;
  technologyLevel?: string;
}) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  const worldId = randomUUID();
  
  const [newWorld] = await db
    .insert(worlds)
    .values({
      id: worldId,
      createdBy: user.id,
      name: data.name,
      tagline: data.tagline,
      description: data.description,
      cosmology: data.cosmology,
      physicsRules: data.physicsRules,
      technologyLevel: data.technologyLevel,
      isFree: false,
      isPublished: false,
    })
    .returning();

  return newWorld;
}

/**
 * Update an existing world
 */
export async function updateWorld(
  worldId: string,
  data: Partial<{
    name: string;
    tagline: string;
    description: string;
    cosmology: any;
    physicsRules: string;
    technologyLevel: string;
  }>
) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify ownership
  await getWorldById(worldId);

  const [updated] = await db
    .update(worlds)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(worlds.id, worldId))
    .returning();

  return updated;
}

/**
 * Delete a world (cascades to all related data)
 */
export async function deleteWorld(worldId: string) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify ownership
  await getWorldById(worldId);

  await db
    .delete(worlds)
    .where(eq(worlds.id, worldId));

  return { success: true };
}

/**
 * Publish/unpublish a world
 */
export async function publishWorld(worldId: string, isPublished: boolean) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify ownership
  await getWorldById(worldId);

  const [updated] = await db
    .update(worlds)
    .set({
      isPublished,
      updatedAt: new Date(),
    })
    .where(eq(worlds.id, worldId))
    .returning();

  return updated;
}

/**
 * Add a magic system to a world
 */
export async function addMagicSystemToWorld(
  worldId: string,
  systemType: string,
  notes?: string
) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify ownership
  await getWorldById(worldId);

  const [system] = await db
    .insert(worldMagicSystems)
    .values({
      id: randomUUID(),
      worldId,
      systemType,
      isActive: true,
      notes,
    })
    .returning();

  return system;
}

/**
 * Remove a magic system from a world
 */
export async function removeMagicSystemFromWorld(systemId: string) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  await db
    .delete(worldMagicSystems)
    .where(eq(worldMagicSystems.id, systemId));

  return { success: true };
}

/**
 * Get all magic systems for a world
 */
export async function getWorldMagicSystems(worldId: string) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify ownership
  await getWorldById(worldId);

  const systems = await db
    .select()
    .from(worldMagicSystems)
    .where(eq(worldMagicSystems.worldId, worldId));

  return systems;
}

/**
 * Add a calendar to a world
 */
export async function addCalendarToWorld(
  worldId: string,
  calendarId: string,
  isPrimary: boolean = false,
  notes?: string
) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify ownership
  await getWorldById(worldId);

  const [calendar] = await db
    .insert(worldCalendars)
    .values({
      id: randomUUID(),
      worldId,
      calendarId,
      isPrimary,
      notes,
    })
    .returning();

  return calendar;
}

/**
 * Remove a calendar from a world
 */
export async function removeCalendarFromWorld(calendarAssignmentId: string) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  await db
    .delete(worldCalendars)
    .where(eq(worldCalendars.id, calendarAssignmentId));

  return { success: true };
}

/**
 * Get all calendars for a world
 */
export async function getWorldCalendars(worldId: string) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify ownership
  await getWorldById(worldId);

  const calendars = await db
    .select()
    .from(worldCalendars)
    .where(eq(worldCalendars.worldId, worldId));

  return calendars;
}
