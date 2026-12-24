'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';
import { ImagePlus, LayoutGrid, Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { DataTable, ProductCell, TableSkeleton, type Column } from '@/components/dashboard/DataTable';
import { IMAGE_TYPES, imageProblem } from '@/components/shared/ImagePicker';
import { SafeImage } from '@/components/shared/SafeImage';
import { EmptyState, ErrorState } from '@/components/shared/StateMessage';
import { Badge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Dialog } from '@/components/ui/dialog';
import { Field, Input, Textarea } from '@/components/ui/form';
import { Spinner } from '@/components/ui/spinner';
import { apiSend, errorMessage, uploadImage } from '@/lib/api';
import type { Category } from '@/lib/api-types';
import { runAction } from '@/lib/run-action';
import { useApi } from '@/lib/use-api';

function CategoryDialog({ category, onClose, onSaved }: { category: Category | null; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState(category?.name ?? '');
  const [description, setDescription] = useState(category?.description ?? '');
  const [image, setImage] = useState(category?.image ?? '');
  const [isActive, setIsActive] = useState(category?.isActive ?? true);
  const [errors, setErrors] = useState<{ name?: string; description?: string; image?: string }>({});
  const [busy, setBusy] = useState<'upload' | 'save' | null>(null);

  const chooseImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const problem = imageProblem(file);
    if (problem) {
      toast.error(problem);
      return;
    }
    setBusy('upload');
    try {
      setImage(await uploadImage(file));
      setErrors((current) => ({ ...current, image: '' }));
    } catch (error) {
      toast.error(errorMessage(error));
    }
    setBusy(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = {
      name: name.trim().length < 2 ? 'Name must be at least 2 characters' : '',
      description: description.trim().length < 10 ? 'Description must be at least 10 characters' : '',
      image: image ? '' : 'Add a picture',
    };
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;

    setBusy('save');
    const body = { name: name.trim(), description: description.trim(), image, isActive };
    const isSaved = await runAction(
      () => (category ? apiSend('PATCH', `/admin/categories/${category._id}`, body) : apiSend('POST', '/admin/categories', body)),
      category ? 'Category updated' : 'Category created',
      onSaved
    );
    setBusy(null);
    if (isSaved) onClose();
  };

  return (
    <Dialog open onOpenChange={() => !busy && onClose()} title={category ? 'Edit category' : 'New category'}>
      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <Field id="category-image" label="Picture" error={errors.image}>
          <label className="relative grid h-36 cursor-pointer place-items-center overflow-hidden rounded-lg border-2 border-dashed bg-background font-semibold text-muted hover:border-primary has-focus-visible:outline-2 has-focus-visible:outline-primary">
            {image ? <SafeImage src={image} alt="Category picture" sizes="480px" /> : null}
            {busy === 'upload' ? (
              <Spinner className="relative size-7" />
            ) : image ? null : (
              <span className="flex items-center gap-2">
                <ImagePlus aria-hidden className="size-5" /> Choose a picture
              </span>
            )}
            <input id="category-image" type="file" accept={IMAGE_TYPES.join(',')} disabled={busy !== null} onChange={chooseImage} className="absolute inset-0 cursor-pointer opacity-0" />
          </label>
        </Field>
        <Field id="category-name" label="Name" error={errors.name}>
          <Input id="category-name" maxLength={40} value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Field id="category-description" label="Description" error={errors.description}>
          <Textarea id="category-description" maxLength={200} value={description} onChange={(event) => setDescription(event.target.value)} className="min-h-20" />
        </Field>
        <label className="flex cursor-pointer items-center gap-2.5 font-medium">
          <input type="checkbox" checked={isActive} onChange={(event) => setIsActive(event.target.checked)} className="size-4.5 accent-primary" />
          Active (visible to visitors and sellers)
        </label>
        <Button type="submit" className="w-full" disabled={busy !== null}>
          {busy === 'save' ? <Spinner /> : null} Save category
        </Button>
      </form>
    </Dialog>
  );
}

export function AdminCategories() {
  const { data, error, isLoading, reload } = useApi<Category[]>('/admin/categories');
  const [editing, setEditing] = useState<{ category: Category | null } | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);

  const columns: Column<Category>[] = [
    {
      header: 'Category',
      cell: (category) => (
        <ProductCell image={<SafeImage src={category.image} alt="" sizes="48px" />} title={category.name}>
          {category.description}
        </ProductCell>
      ),
    },
    { header: 'Listings', cell: (category) => <span className="tabular-nums">{category.listingCount}</span> },
    { header: 'Status', cell: (category) => <Badge tone={category.isActive ? 'green' : 'grey'}>{category.isActive ? 'Active' : 'Hidden'}</Badge> },
    {
      header: 'Action',
      cell: (category) => (
        <span className="inline-flex gap-2">
          <Button size="sm" variant="outline" onClick={() => setEditing({ category })}>
            <Pencil /> Edit
          </Button>
          <Button
            size="sm"
            variant="danger-outline"
            disabled={category.listingCount > 0}
            title={category.listingCount > 0 ? 'A category with listings cannot be deleted' : undefined}
            onClick={() => setDeleting(category)}
          >
            <Trash2 /> Delete
          </Button>
        </span>
      ),
    },
  ];

  const addButton = (
    <Button onClick={() => setEditing({ category: null })}>
      <Plus /> New category
    </Button>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">A category with listings cannot be deleted. Hide it instead.</p>
        {addButton}
      </div>
      {isLoading ? (
        <TableSkeleton />
      ) : error || !data ? (
        <ErrorState message={error ?? 'Categories could not be loaded'} onRetry={reload} />
      ) : data.length === 0 ? (
        <EmptyState icon={LayoutGrid} title="No categories yet" description="Sellers need a category before they can post a listing." action={addButton} />
      ) : (
        <div className="overflow-hidden rounded-card border bg-surface">
          <DataTable columns={columns} rows={data} rowKey={(category) => category._id} />
        </div>
      )}
      {editing ? <CategoryDialog category={editing.category} onClose={() => setEditing(null)} onSaved={reload} /> : null}
      {deleting ? (
        <ConfirmDialog
          open
          onOpenChange={() => setDeleting(null)}
          title={`Delete ${deleting.name}?`}
          description="This cannot be undone."
          confirmLabel="Delete category"
          tone="danger"
          onConfirm={() => runAction(() => apiSend('DELETE', `/admin/categories/${deleting._id}`), 'Category deleted', reload)}
        />
      ) : null}
    </div>
  );
}
