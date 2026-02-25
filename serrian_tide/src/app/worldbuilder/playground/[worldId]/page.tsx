import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/server/session";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { GradientText } from "@/components/GradientText";
import { getWorldById } from "../actions";

export default async function WorldDetailPage({
  params,
}: {
  params: { worldId: string };
}) {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  const world = await getWorldById(params.worldId);

  return (
    <main className="min-h-screen px-6 py-10">
      <header className="max-w-7xl mx-auto mb-8">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <GradientText
              as="h1"
              variant="title"
              glow
              className="font-evanescent text-4xl sm:text-5xl tracking-tight"
            >
              {world.name}
            </GradientText>
            {world.tagline && (
              <p className="mt-2 text-lg text-violet-200/80 italic">
                {world.tagline}
              </p>
            )}
            {world.description && (
              <p className="mt-3 text-sm text-zinc-300/90 max-w-3xl">
                {world.description}
              </p>
            )}
          </div>
          <Link href="/worldbuilder/playground">
            <Button variant="secondary" size="sm">
              ← Back to Worlds
            </Button>
          </Link>
        </div>

        <div className="flex gap-2">
          {world.technologyLevel && (
            <span className="px-3 py-1 rounded-lg bg-violet-400/20 text-violet-200 text-sm">
              {world.technologyLevel}
            </span>
          )}
          {world.isPublished && (
            <span className="px-3 py-1 rounded-lg bg-emerald-400/20 text-emerald-200 text-sm">
              Published
            </span>
          )}
        </div>
      </header>

      <section className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Overview */}
          <Card
            padded={false}
            className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur p-6 shadow-2xl"
          >
            <div className="mb-4">
              <GradientText
                as="h2"
                variant="card-title"
                className="font-portcullion text-xl"
              >
                Overview
              </GradientText>
            </div>

            <div className="space-y-4">
              {world.physicsRules && (
                <div>
                  <h3 className="text-sm font-semibold text-zinc-400 mb-1">
                    Physics Rules
                  </h3>
                  <p className="text-sm text-zinc-300/90">
                    {world.physicsRules}
                  </p>
                </div>
              )}

              {world.cosmology && (
                <div>
                  <h3 className="text-sm font-semibold text-zinc-400 mb-2">
                    Cosmology
                  </h3>
                  <div className="space-y-2 text-sm text-zinc-300/90">
                    {world.cosmology.creationMyth && (
                      <div>
                        <span className="text-violet-300 font-medium">Creation: </span>
                        {world.cosmology.creationMyth}
                      </div>
                    )}
                    {world.cosmology.planes && (
                      <div>
                        <span className="text-violet-300 font-medium">Planes: </span>
                        {world.cosmology.planes}
                      </div>
                    )}
                    {world.cosmology.afterlife && (
                      <div>
                        <span className="text-violet-300 font-medium">Afterlife: </span>
                        {world.cosmology.afterlife}
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-zinc-700">
                <Link href={`/worldbuilder/playground/${world.id}/edit`}>
                  <Button variant="secondary" size="sm" className="w-full">
                    Edit Overview
                  </Button>
                </Link>
              </div>
            </div>
          </Card>

          {/* Locations */}
          <Card
            padded={false}
            className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <GradientText
                as="h2"
                variant="card-title"
                className="font-portcullion text-xl"
              >
                Locations
              </GradientText>
              <span className="text-xs px-2 py-1 rounded bg-amber-400/20 text-amber-200">
                Coming Soon
              </span>
            </div>
            <p className="text-sm text-zinc-400 mb-4">
              Create a hierarchical structure of locations: continents, regions, cities, and specific places.
            </p>
            <Button variant="ghost" size="sm" disabled>
              Manage Locations
            </Button>
          </Card>

          {/* Factions */}
          <Card
            padded={false}
            className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <GradientText
                as="h2"
                variant="card-title"
                className="font-portcullion text-xl"
              >
                Factions
              </GradientText>
              <span className="text-xs px-2 py-1 rounded bg-amber-400/20 text-amber-200">
                Coming Soon
              </span>
            </div>
            <p className="text-sm text-zinc-400 mb-4">
              Define organizations, governments, guilds, and their relationships with each other.
            </p>
            <Button variant="ghost" size="sm" disabled>
              Manage Factions
            </Button>
          </Card>

          {/* Timeline */}
          <Card
            padded={false}
            className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <GradientText
                as="h2"
                variant="card-title"
                className="font-portcullion text-xl"
              >
                Timeline & Eras
              </GradientText>
              <span className="text-xs px-2 py-1 rounded bg-amber-400/20 text-amber-200">
                Coming Soon
              </span>
            </div>
            <p className="text-sm text-zinc-400 mb-4">
              Define historical eras, major events, and the passage of time in your world.
            </p>
            <Button variant="ghost" size="sm" disabled>
              Manage Timeline
            </Button>
          </Card>

          {/* Magic Systems */}
          <Card
            padded={false}
            className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <GradientText
                as="h2"
                variant="card-title"
                className="font-portcullion text-xl"
              >
                Magic Systems
              </GradientText>
              <span className="text-xs px-2 py-1 rounded bg-amber-400/20 text-amber-200">
                Coming Soon
              </span>
            </div>
            <p className="text-sm text-zinc-400 mb-4">
              Select which magic systems are active in this world.
            </p>
            <Button variant="ghost" size="sm" disabled>
              Configure Systems
            </Button>
          </Card>

          {/* Calendars */}
          <Card
            padded={false}
            className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <GradientText
                as="h2"
                variant="card-title"
                className="font-portcullion text-xl"
              >
                Calendars
              </GradientText>
              <span className="text-xs px-2 py-1 rounded bg-amber-400/20 text-amber-200">
                Coming Soon
              </span>
            </div>
            <p className="text-sm text-zinc-400 mb-4">
              Assign calendars to track time in this world.
            </p>
            <Button variant="ghost" size="sm" disabled>
              Configure Calendars
            </Button>
          </Card>
        </div>

        {/* Export Section */}
        <Card
          padded={false}
          className="mt-8 rounded-2xl border border-emerald-300/30 bg-emerald-300/5 p-6 backdrop-blur"
        >
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-emerald-400/20">
              <svg
                className="h-6 w-6 text-emerald-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-emerald-200 mb-2">
                Export to Campaign
              </h3>
              <p className="text-sm text-zinc-300/90 mb-4">
                Once your world is ready, export it as a campaign template in the Gods' Realm.
              </p>
              <Button variant="primary" size="sm" disabled>
                Export to Campaign (Coming Soon)
              </Button>
            </div>
          </div>
        </Card>
      </section>
    </main>
  );
}
