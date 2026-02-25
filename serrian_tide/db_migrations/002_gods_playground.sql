-- ============================================
-- G.O.D's Playground Schema
-- Migration: 002
-- Created: 2026-02-25
-- ============================================

-- ============================================
-- WORLDS
-- ============================================

CREATE TABLE IF NOT EXISTS "worlds" (
  "id" varchar(36) PRIMARY KEY NOT NULL,
  "created_by" varchar(36) NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "name" varchar(255) NOT NULL,
  "tagline" text,
  "description" text,
  
  -- World Characteristics
  "cosmology" jsonb,
  "physics_rules" text,
  "technology_level" varchar(100),
  
  -- Metadata
  "is_free" boolean DEFAULT false NOT NULL,
  "is_published" boolean DEFAULT false NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "idx_worlds_created_by" ON "worlds"("created_by");

-- ============================================
-- WORLD SYSTEMS (Magic Systems)
-- ============================================

CREATE TABLE IF NOT EXISTS "world_magic_systems" (
  "id" varchar(36) PRIMARY KEY NOT NULL,
  "world_id" varchar(36) NOT NULL REFERENCES "worlds"("id") ON DELETE CASCADE,
  "system_type" varchar(50) NOT NULL,
  "is_active" boolean DEFAULT true NOT NULL,
  "notes" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "idx_world_magic_systems_world_id" ON "world_magic_systems"("world_id");

-- ============================================
-- WORLD CALENDARS
-- ============================================

CREATE TABLE IF NOT EXISTS "world_calendars" (
  "id" varchar(36) PRIMARY KEY NOT NULL,
  "world_id" varchar(36) NOT NULL REFERENCES "worlds"("id") ON DELETE CASCADE,
  "calendar_id" varchar(36) NOT NULL REFERENCES "calendars"("id") ON DELETE CASCADE,
  "is_primary" boolean DEFAULT false NOT NULL,
  "notes" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "idx_world_calendars_world_id" ON "world_calendars"("world_id");
CREATE INDEX IF NOT EXISTS "idx_world_calendars_calendar_id" ON "world_calendars"("calendar_id");

-- ============================================
-- LOCATIONS (Hierarchical)
-- ============================================

CREATE TABLE IF NOT EXISTS "locations" (
  "id" varchar(36) PRIMARY KEY NOT NULL,
  "world_id" varchar(36) NOT NULL REFERENCES "worlds"("id") ON DELETE CASCADE,
  "parent_location_id" varchar(36) REFERENCES "locations"("id") ON DELETE CASCADE,
  "name" varchar(255) NOT NULL,
  "location_type" varchar(50) NOT NULL,
  "description" text,
  
  -- Demographics & Geography
  "population" integer,
  "climate" varchar(100),
  "resources" text,
  "coordinates" text,
  
  -- Metadata
  "is_published" boolean DEFAULT false NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "idx_locations_world_id" ON "locations"("world_id");
CREATE INDEX IF NOT EXISTS "idx_locations_parent_id" ON "locations"("parent_location_id");
CREATE INDEX IF NOT EXISTS "idx_locations_type" ON "locations"("location_type");

-- ============================================
-- FACTIONS
-- ============================================

CREATE TABLE IF NOT EXISTS "factions" (
  "id" varchar(36) PRIMARY KEY NOT NULL,
  "world_id" varchar(36) NOT NULL REFERENCES "worlds"("id") ON DELETE CASCADE,
  "created_by" varchar(36) NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "name" varchar(255) NOT NULL,
  "faction_type" varchar(100),
  "description" text,
  "goals" text,
  "resources" text,
  "size" varchar(50),
  "power_level" integer,
  
  -- Metadata
  "is_free" boolean DEFAULT false NOT NULL,
  "is_published" boolean DEFAULT false NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "idx_factions_world_id" ON "factions"("world_id");
CREATE INDEX IF NOT EXISTS "idx_factions_created_by" ON "factions"("created_by");

-- ============================================
-- FACTION RELATIONSHIPS
-- ============================================

CREATE TABLE IF NOT EXISTS "faction_relationships" (
  "id" varchar(36) PRIMARY KEY NOT NULL,
  "faction_id" varchar(36) NOT NULL REFERENCES "factions"("id") ON DELETE CASCADE,
  "related_faction_id" varchar(36) NOT NULL REFERENCES "factions"("id") ON DELETE CASCADE,
  "relationship_type" varchar(50),
  "strength" integer,
  "notes" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "idx_faction_relationships_faction_id" ON "faction_relationships"("faction_id");
CREATE INDEX IF NOT EXISTS "idx_faction_relationships_related_id" ON "faction_relationships"("related_faction_id");

-- ============================================
-- LOCATION ASSIGNMENTS
-- ============================================

CREATE TABLE IF NOT EXISTS "location_races" (
  "id" varchar(36) PRIMARY KEY NOT NULL,
  "location_id" varchar(36) NOT NULL REFERENCES "locations"("id") ON DELETE CASCADE,
  "race_id" varchar(36) NOT NULL REFERENCES "races"("id") ON DELETE CASCADE,
  "population_percentage" integer,
  "notes" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "idx_location_races_location_id" ON "location_races"("location_id");
CREATE INDEX IF NOT EXISTS "idx_location_races_race_id" ON "location_races"("race_id");

CREATE TABLE IF NOT EXISTS "location_creatures" (
  "id" varchar(36) PRIMARY KEY NOT NULL,
  "location_id" varchar(36) NOT NULL REFERENCES "locations"("id") ON DELETE CASCADE,
  "creature_id" varchar(36) NOT NULL REFERENCES "creatures"("id") ON DELETE CASCADE,
  "rarity" varchar(50),
  "notes" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "idx_location_creatures_location_id" ON "location_creatures"("location_id");
CREATE INDEX IF NOT EXISTS "idx_location_creatures_creature_id" ON "location_creatures"("creature_id");

CREATE TABLE IF NOT EXISTS "location_factions" (
  "id" varchar(36) PRIMARY KEY NOT NULL,
  "location_id" varchar(36) NOT NULL REFERENCES "locations"("id") ON DELETE CASCADE,
  "faction_id" varchar(36) NOT NULL REFERENCES "factions"("id") ON DELETE CASCADE,
  "influence_level" integer,
  "notes" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "idx_location_factions_location_id" ON "location_factions"("location_id");
CREATE INDEX IF NOT EXISTS "idx_location_factions_faction_id" ON "location_factions"("faction_id");

-- ============================================
-- WORLD ERAS & TIMELINE
-- ============================================

CREATE TABLE IF NOT EXISTS "world_eras" (
  "id" varchar(36) PRIMARY KEY NOT NULL,
  "world_id" varchar(36) NOT NULL REFERENCES "worlds"("id") ON DELETE CASCADE,
  "name" varchar(255) NOT NULL,
  "start_year" integer NOT NULL,
  "end_year" integer,
  "description" text,
  "major_events" jsonb,
  "order" integer NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "idx_world_eras_world_id" ON "world_eras"("world_id");
CREATE INDEX IF NOT EXISTS "idx_world_eras_order" ON "world_eras"("order");

-- ============================================
-- NOTABLE FIGURES
-- ============================================

CREATE TABLE IF NOT EXISTS "world_figures" (
  "id" varchar(36) PRIMARY KEY NOT NULL,
  "world_id" varchar(36) NOT NULL REFERENCES "worlds"("id") ON DELETE CASCADE,
  "npc_id" varchar(36) REFERENCES "npcs"("id") ON DELETE SET NULL,
  "name" varchar(255) NOT NULL,
  "title" varchar(255),
  "importance" varchar(50),
  "era_id" varchar(36) REFERENCES "world_eras"("id") ON DELETE SET NULL,
  "description" text,
  "status" varchar(50),
  "legacy" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "idx_world_figures_world_id" ON "world_figures"("world_id");
CREATE INDEX IF NOT EXISTS "idx_world_figures_npc_id" ON "world_figures"("npc_id");
CREATE INDEX IF NOT EXISTS "idx_world_figures_era_id" ON "world_figures"("era_id");

-- ============================================
-- CAMPAIGN-WORLD LINK
-- ============================================

ALTER TABLE "campaigns" ADD COLUMN IF NOT EXISTS "world_id" varchar(36) REFERENCES "worlds"("id") ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS "idx_campaigns_world_id" ON "campaigns"("world_id");
