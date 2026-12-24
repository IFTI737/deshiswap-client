import type { Metadata } from 'next';
import { LayoutGrid } from 'lucide-react';
import { CategoryGrid } from '@/components/listing/CategoryCard';
import { PageIntro } from '@/components/shared/PageIntro';
import { EmptyState } from '@/components/shared/StateMessage';
import { publicData } from '@/lib/api-server';
import type { Category } from '@/lib/api-types';

export const metadata: Metadata = { title: 'Categories' };
export const dynamic = 'force-dynamic';

export default async function CategoriesPage() {
  const categories = await publicData<Category[]>('/categories');

  return (
    <>
      <PageIntro title="Categories" description="Choose a category to see what people are selling." />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {categories.length > 0 ? (
          <CategoryGrid categories={categories} />
        ) : (
          <EmptyState icon={LayoutGrid} title="No categories yet" description="Categories will appear here soon." />
        )}
      </div>
    </>
  );
}
