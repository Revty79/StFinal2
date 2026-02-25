'use server';

import { randomUUID } from 'crypto';
import { eq, and, asc } from 'drizzle-orm';
import { db } from '@/db/client';
import { worldEras, worldFigures } from '@/db/schema';
import { getSessionUser } from '@/server/session';
import { getWorldById } from '../actions';

// Types
export type WorldEra = typeof worldEras.$inferSelect;
export type WorldFigure = typeof worldFigures.$inferSelect;

/**
 * Get all eras for a world (ordered by order field)
 */
export async function getErasByWorld(worldId: string) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify world ownership
  await getWorldById(worldId);

  const eras = await db
    .select()
    .from(worldEras)
    .where(eq(worldEras.worldId, worldId))
    .orderBy(asc(worldEras.order));

  return eras;
}

/**
 * Get a single era by ID
 */
export async function getEraById(eraId: string) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  const [era] = await db
    .select()
    .from(worldEras)
    .where(eq(worldEras.id, eraId))
    .limit(1);

  if (!era) {
    throw new Error('Era not found');
  }

  // Verify world ownership
  await getWorldById(era.worldId);

  return era;
}

/**
 * Create a new era
 */
export async function createEra(data: {
  worldId: string;
  name: string;
  startYear: number;
  endYear?: number;
  description?: string;
  majorEvents?: Array<{ year: number; name: string; description: string }>;
  order: number;
}) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify world ownership
  await getWorldById(data.worldId);

  const [newEra] = await db
    .insert(worldEras)
    .values({
      id: randomUUID(),
      worldId: data.worldId,
      name: data.name,
      startYear: data.startYear,
      endYear: data.endYear,
      description: data.description,
      majorEvents: data.majorEvents,
      order: data.order,
    })
    .returning();

  return newEra;
}

/**
 * Update an era
 */
export async function updateEra(
  eraId: string,
  data: Partial<{
    name: string;
    startYear: number;
    endYear: number;
    description: string;
    majorEvents: Array<{ year: number; name: string; description: string }>;
    order: number;
  }>
) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify ownership
  await getEraById(eraId);

  const [updated] = await db
    .update(worldEras)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(worldEras.id, eraId))
    .returning();

  return updated;
}

/**
 * Delete an era
 */
export async function deleteEra(eraId: string) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify ownership
  await getEraById(eraId);

  await db
    .delete(worldEras)
    .where(eq(worldEras.id, eraId));

  return { success: true };
}

/**
 * Get all figures for a world
 */
export async function getFiguresByWorld(worldId: string) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify world ownership
  await getWorldById(worldId);

  const figures = await db
    .select()
    .from(worldFigures)
    .where(eq(worldFigures.worldId, worldId));

  return figures;
}

/**
 * Get all figures for an era
 */
export async function getFiguresByEra(eraId: string) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify era ownership
  await getEraById(eraId);

  const figures = await db
    .select()
    .from(worldFigures)
    .where(eq(worldFigures.eraId, eraId));

  return figures;
}

/**
 * Get a single figure by ID
 */
export async function getFigureById(figureId: string) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  const [figure] = await db
    .select()
    .from(worldFigures)
    .where(eq(worldFigures.id, figureId))
    .limit(1);

  if (!figure) {
    throw new Error('Figure not found');
  }

  // Verify world ownership
  await getWorldById(figure.worldId);

  return figure;
}

/**
 * Create a new notable figure
 */
export async function createFigure(data: {
  worldId: string;
  npcId?: string;
  name: string;
  title?: string;
  importance?: string;
  eraId?: string;
  description?: string;
  status?: string;
  legacy?: string;
}) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify world ownership
  await getWorldById(data.worldId);

  const [newFigure] = await db
    .insert(worldFigures)
    .values({
      id: randomUUID(),
      worldId: data.worldId,
      npcId: data.npcId,
      name: data.name,
      title: data.title,
      importance: data.importance,
      eraId: data.eraId,
      description: data.description,
      status: data.status,
      legacy: data.legacy,
    })
    .returning();

  return newFigure;
}

/**
 * Update a notable figure
 */
export async function updateFigure(
  figureId: string,
  data: Partial<{
    npcId: string;
    name: string;
    title: string;
    importance: string;
    eraId: string;
    description: string;
    status: string;
    legacy: string;
  }>
) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify ownership
  await getFigureById(figureId);

  const [updated] = await db
    .update(worldFigures)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(worldFigures.id, figureId))
    .returning();

  return updated;
}

/**
 * Delete a notable figure
 */
export async function deleteFigure(figureId: string) {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify ownership
  await getFigureById(figureId);

  await db
    .delete(worldFigures)
    .where(eq(worldFigures.id, figureId));

  return { success: true };
}
