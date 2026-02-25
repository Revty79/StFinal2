'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { GradientText } from '@/components/GradientText';
import { Input } from '@/components/Input';
import { FormField } from '@/components/FormField';
import { createWorld } from '../actions';

export default function CreateWorldPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    tagline: '',
    description: '',
    technologyLevel: '',
    physicsRules: '',
    cosmology: {
      creationMyth: '',
      planes: '',
      afterlife: '',
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const world = await createWorld({
        name: formData.name,
        tagline: formData.tagline || undefined,
        description: formData.description || undefined,
        technologyLevel: formData.technologyLevel || undefined,
        physicsRules: formData.physicsRules || undefined,
        cosmology: {
          creationMyth: formData.cosmology.creationMyth || undefined,
          planes: formData.cosmology.planes || undefined,
          afterlife: formData.cosmology.afterlife || undefined,
        },
      });

      router.push(`/worldbuilder/playground/${world.id}`);
    } catch (err: any) {
      setError(err.message || 'Failed to create world');
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen px-6 py-10">
      <header className="max-w-4xl mx-auto mb-8">
        <div className="flex items-center justify-between mb-4">
          <GradientText
            as="h1"
            variant="title"
            glow
            className="font-evanescent text-3xl sm:text-4xl tracking-tight"
          >
            Create New World
          </GradientText>
          <Link href="/worldbuilder/playground">
            <Button variant="secondary" size="sm">
              Cancel
            </Button>
          </Link>
        </div>
        <p className="text-sm text-zinc-300/90">
          Define the foundation of your universe. You can add locations, factions, and timelines later.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
        <Card padded={false} className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur p-8 shadow-2xl">
          {error && (
            <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-200 text-sm">
              {error}
            </div>
          )}

          {/* Basic Info */}
          <div className="mb-8">
            <h2 className="text-xl font-portcullion text-violet-200 mb-4">Basic Information</h2>
            
            <FormField label="World Name" required className="mb-4">
              <Input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Aetheria, The Broken Realms"
                required
              />
            </FormField>

            <FormField label="Tagline" className="mb-4">
              <Input
                type="text"
                value={formData.tagline}
                onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                placeholder="A brief, evocative phrase"
              />
            </FormField>

            <FormField label="Description" className="mb-4">
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe your world..."
                rows={4}
                className="w-full px-4 py-3 rounded-lg bg-zinc-800/50 border border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
              />
            </FormField>

            <FormField label="Technology Level" className="mb-4">
              <select
                value={formData.technologyLevel}
                onChange={(e) => setFormData({ ...formData, technologyLevel: e.target.value })}
                className="w-full px-4 py-3 rounded-lg bg-zinc-800/50 border border-zinc-700 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
              >
                <option value="">Select...</option>
                <option value="Stone Age">Stone Age</option>
                <option value="Bronze Age">Bronze Age</option>
                <option value="Iron Age">Iron Age</option>
                <option value="Medieval">Medieval</option>
                <option value="Renaissance">Renaissance</option>
                <option value="Industrial">Industrial</option>
                <option value="Modern">Modern</option>
                <option value="Futuristic">Futuristic</option>
                <option value="Post-Apocalyptic">Post-Apocalyptic</option>
                <option value="Magitech">Magitech</option>
                <option value="Mixed">Mixed Eras</option>
              </select>
            </FormField>
          </div>

          {/* Physics & Rules */}
          <div className="mb-8">
            <h2 className="text-xl font-portcullion text-violet-200 mb-4">World Rules</h2>
            
            <FormField label="Physics Rules" className="mb-4">
              <textarea
                value={formData.physicsRules}
                onChange={(e) => setFormData({ ...formData, physicsRules: e.target.value })}
                placeholder="How does physics work in this world? Any special rules or anomalies?"
                rows={3}
                className="w-full px-4 py-3 rounded-lg bg-zinc-800/50 border border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
              />
            </FormField>
          </div>

          {/* Cosmology */}
          <div className="mb-8">
            <h2 className="text-xl font-portcullion text-violet-200 mb-4">Cosmology (Optional)</h2>
            
            <FormField label="Creation Myth" className="mb-4">
              <textarea
                value={formData.cosmology.creationMyth}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  cosmology: { ...formData.cosmology, creationMyth: e.target.value }
                })}
                placeholder="How was this world created?"
                rows={3}
                className="w-full px-4 py-3 rounded-lg bg-zinc-800/50 border border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
              />
            </FormField>

            <FormField label="Planes of Existence" className="mb-4">
              <textarea
                value={formData.cosmology.planes}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  cosmology: { ...formData.cosmology, planes: e.target.value }
                })}
                placeholder="Material plane, astral plane, shadow realm, etc."
                rows={2}
                className="w-full px-4 py-3 rounded-lg bg-zinc-800/50 border border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
              />
            </FormField>

            <FormField label="Afterlife" className="mb-4">
              <textarea
                value={formData.cosmology.afterlife}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  cosmology: { ...formData.cosmology, afterlife: e.target.value }
                })}
                placeholder="What happens when mortals die?"
                rows={2}
                className="w-full px-4 py-3 rounded-lg bg-zinc-800/50 border border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
              />
            </FormField>
          </div>

          {/* Actions */}
          <div className="flex gap-4">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="flex-1"
              disabled={isSubmitting || !formData.name}
            >
              {isSubmitting ? 'Creating...' : 'Create World'}
            </Button>
            <Link href="/worldbuilder/playground" className="flex-1">
              <Button type="button" variant="secondary" size="lg" className="w-full">
                Cancel
              </Button>
            </Link>
          </div>
        </Card>
      </form>
    </main>
  );
}
