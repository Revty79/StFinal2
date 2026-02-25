import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/server/session";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { GradientText } from "@/components/GradientText";
import { getWorlds } from "./actions";

type RoleCapabilities = {
  isAdmin: boolean;
  canWorldBuild: boolean;
};

function getCapabilities(role: string | null | undefined): RoleCapabilities {
  const r = (role ?? "").toLowerCase();
  const isAdmin = r === "admin";
  const canWorldBuild =
    isAdmin ||
    r === "privileged" ||
    r === "world_builder" ||
    r === "world_developer" ||
    r === "universe_creator";

  return { isAdmin, canWorldBuild };
}

export default async function PlaygroundPage() {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  const { canWorldBuild } = getCapabilities(user.role);

  if (!canWorldBuild) {
    return (
      <main className="min-h-screen px-6 py-10">
        <section className="max-w-3xl mx-auto">
          <Card
            padded={false}
            className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur p-6 shadow-2xl"
          >
            <GradientText
              as="h1"
              variant="title"
              glow
              className="font-evanescent text-3xl sm:text-4xl tracking-tight mb-2"
            >
              The G.O.D's Playground (Locked)
            </GradientText>
            <p className="text-base text-zinc-300/90">
              Your current role{" "}
              <span className="font-semibold">{user.role}</span> does not have
              world-building permissions yet.
            </p>
            <p className="mt-2 text-sm text-zinc-400">
              Only G.O.D-level roles and trusted builders can shape worlds
              here.
            </p>
            <div className="mt-4 flex gap-3">
              <Link href="/worldbuilder">
                <Button variant="secondary" size="sm">
                  ← Back to Source Forge
                </Button>
              </Link>
            </div>
          </Card>
        </section>
      </main>
    );
  }

  // Get user's worlds
  const worlds = await getWorlds();

  return (
    <main className="min-h-screen px-6 py-10">
      <header className="max-w-7xl mx-auto mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <GradientText
            as="h1"
            variant="title"
            glow
            className="font-evanescent text-4xl sm:text-5xl tracking-tight"
          >
            The G.O.D's Playground
          </GradientText>
          <p className="mt-1 text-sm text-zinc-300/90">
            Assemble complete universes from your toolbox components
          </p>
        </div>

        <div className="flex gap-3">
          <Link href="/worldbuilder">
            <Button variant="secondary" size="sm">
              ← Source Forge
            </Button>
          </Link>
          <Link href="/worldbuilder/playground/create">
            <Button variant="primary" size="sm">
              + Create World
            </Button>
          </Link>
        </div>
      </header>

      <section className="max-w-7xl mx-auto">
        {worlds.length === 0 ? (
          <Card
            variant="subtle"
            padded={false}
            className="rounded-2xl border border-violet-300/30 bg-violet-300/5 p-6 backdrop-blur text-center"
          >
            <div className="flex flex-col items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-violet-400/20">
                <svg
                  className="h-8 w-8 text-violet-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-violet-200 mb-2">
                  No Worlds Yet
                </h2>
                <p className="text-sm text-zinc-300/90 max-w-md mx-auto">
                  Create your first world to start assembling cosmos from your toolbox components.
                  Define cosmology, locations, factions, and timelines.
                </p>
              </div>
              <Link href="/worldbuilder/playground/create">
                <Button variant="primary" size="md">
                  Create Your First World
                </Button>
              </Link>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {worlds.map((world) => (
              <Link
                key={world.id}
                href={`/worldbuilder/playground/${world.id}`}
              >
                <Card
                  padded={false}
                  className="group rounded-3xl border border-white/10 bg-white/5 backdrop-blur p-6 shadow-2xl hover:shadow-[0_0_40px_rgba(139,92,246,0.15)] transition cursor-pointer"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-violet-400/20">
                      <svg
                        className="h-6 w-6 text-violet-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    </div>
                    {world.isPublished && (
                      <span className="text-xs px-2 py-1 rounded-full bg-emerald-400/20 text-emerald-200">
                        Published
                      </span>
                    )}
                  </div>

                  <GradientText
                    as="h2"
                    variant="card-title"
                    className="font-portcullion text-lg md:text-xl mb-2"
                  >
                    {world.name}
                  </GradientText>

                  {world.tagline && (
                    <p className="text-sm text-violet-200/80 mb-2 italic">
                      {world.tagline}
                    </p>
                  )}

                  {world.description && (
                    <p className="text-sm text-zinc-300/90 line-clamp-2 mb-4">
                      {world.description}
                    </p>
                  )}

                  <div className="flex items-center gap-2 text-xs text-zinc-400">
                    {world.technologyLevel && (
                      <span className="px-2 py-1 rounded bg-zinc-700/50">
                        {world.technologyLevel}
                      </span>
                    )}
                    <span>
                      Updated {new Date(world.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
