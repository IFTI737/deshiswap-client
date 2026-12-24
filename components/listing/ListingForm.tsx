'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ImagePlus, X } from 'lucide-react';
import { toast } from 'sonner';
import { IMAGE_TYPES, imageProblem, MAX_IMAGE_MB } from '@/components/shared/ImagePicker';
import { SafeImage } from '@/components/shared/SafeImage';
import { Button } from '@/components/ui/button';
import { Field, Input, Select, Textarea } from '@/components/ui/form';
import { Spinner } from '@/components/ui/spinner';
import { apiSend, errorMessage, uploadImage } from '@/lib/api';
import type { Category, ListingCondition } from '@/lib/api-types';
import { CONDITION_LABELS } from '@/lib/format';
import { clearErrorOnEdit } from '@/lib/validation';

const MAX_IMAGES = 5;
const MIN_PRICE = 100;
const MAX_PRICE = 900_000;

export interface ListingValues {
  title: string;
  description: string;
  categoryId: string;
  condition: ListingCondition | '';
  price: string;
  location: string;
  images: string[];
}

const EMPTY: ListingValues = { title: '', description: '', categoryId: '', condition: '', price: '', location: '', images: [] };

const validate = (values: ListingValues): Partial<Record<keyof ListingValues, string>> => {
  const price = Number(values.price);
  const title = values.title.trim().length;
  const description = values.description.trim().length;
  return {
    title: title < 5 || title > 90 ? 'Title must be 5 to 90 characters' : '',
    description: description < 20 ? 'Description must be at least 20 characters' : '',
    categoryId: values.categoryId ? '' : 'Choose a category',
    condition: values.condition ? '' : 'Choose a condition',
    price:
      !Number.isInteger(price) || price < MIN_PRICE || price > MAX_PRICE
        ? `Price must be ৳${MIN_PRICE} to ৳${MAX_PRICE.toLocaleString('en-US')}`
        : '',
    location: values.location.trim().length < 2 ? 'Enter a location' : '',
    images: values.images.length === 0 ? 'Add at least one photo' : '',
  };
};

interface ListingFormProps {
  categories: Category[];
  /** Present when editing. */
  listing?: { id: string; values: ListingValues };
}

export function ListingForm({ categories, listing }: ListingFormProps) {
  const router = useRouter();
  const [values, setValues] = useState(listing?.values ?? EMPTY);
  const [errors, setErrors] = useState<ReturnType<typeof validate>>({});
  const [uploading, setUploading] = useState(0);
  const [isBusy, setIsBusy] = useState(false);

  const control = (name: Exclude<keyof ListingValues, 'images'>) => ({
    id: name,
    value: values[name],
    'aria-invalid': Boolean(errors[name]),
    onChange: (event: { target: { value: string } }) => setValues((current) => ({ ...current, [name]: event.target.value })),
  });

  const addPhotos = async (event: ChangeEvent<HTMLInputElement>) => {
    const free = MAX_IMAGES - values.images.length;
    const files = [...(event.target.files ?? [])];
    event.target.value = '';
    if (files.length > free) toast.info(`You can add up to ${MAX_IMAGES} photos`);

    const chosen = files.slice(0, free).filter((file) => {
      const problem = imageProblem(file);
      if (problem) toast.error(`${file.name}: ${problem}`);
      return !problem;
    });

    setUploading(chosen.length);
    for (const file of chosen) {
      try {
        const url = await uploadImage(file);
        setValues((current) => ({ ...current, images: [...current.images, url] }));
        setErrors((current) => ({ ...current, images: '' }));
      } catch (error) {
        toast.error(errorMessage(error));
      }
      setUploading((count) => count - 1);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.values(found).some(Boolean)) {
      toast.error('Please fix the marked fields');
      return;
    }

    const body = { ...values, price: Number(values.price) };
    setIsBusy(true);
    try {
      if (listing) await apiSend('PATCH', `/seller/listings/${listing.id}`, body);
      else await apiSend('POST', '/seller/listings', body);
      toast.success(listing ? 'Changes sent for approval' : 'Listing sent for approval');
      router.push('/dashboard/seller/listings');
    } catch (error) {
      toast.error(errorMessage(error));
      setIsBusy(false);
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit} onChange={clearErrorOnEdit(setErrors)} className="max-w-3xl space-y-5 rounded-card border bg-surface p-5 sm:p-7">
      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold">Photos</legend>
        <ul className="flex flex-wrap gap-3">
          {values.images.map((image, index) => (
            <li key={image} className="relative size-28 overflow-hidden rounded-lg border bg-soft">
              <SafeImage src={image} alt={`Photo ${index + 1}`} sizes="112px" />
              {index === 0 ? <span className="absolute inset-x-0 bottom-0 bg-ink/75 py-0.5 text-center text-xs font-semibold text-white">Cover</span> : null}
              <button
                type="button"
                aria-label={`Remove photo ${index + 1}`}
                onClick={() => setValues((current) => ({ ...current, images: current.images.filter((item) => item !== image) }))}
                className="absolute top-1 right-1 grid size-7 place-items-center rounded-full bg-surface text-danger shadow-card"
              >
                <X className="size-4" />
              </button>
            </li>
          ))}
          {values.images.length < MAX_IMAGES ? (
            <li>
              <label className="relative grid size-28 cursor-pointer place-items-center rounded-lg border-2 border-dashed text-center text-sm font-semibold text-muted hover:border-primary hover:text-primary has-focus-visible:outline-2 has-focus-visible:outline-primary">
                {uploading > 0 ? <Spinner className="size-6" /> : <span className="grid justify-items-center gap-1"><ImagePlus aria-hidden className="size-6" /> Add</span>}
                <input
                  type="file"
                  multiple
                  accept={IMAGE_TYPES.join(',')}
                  disabled={uploading > 0}
                  aria-label="Add photos"
                  onChange={addPhotos}
                  className="absolute inset-0 cursor-pointer opacity-0"
                />
              </label>
            </li>
          ) : null}
        </ul>
        {errors.images ? (
          <p role="alert" className="mt-1.5 text-sm text-danger">{errors.images}</p>
        ) : (
          <p className="mt-1.5 text-sm text-muted">
            Up to {MAX_IMAGES} photos, {MAX_IMAGE_MB} MB each. The first one is the cover.
          </p>
        )}
      </fieldset>

      <Field id="title" label="Title" error={errors.title} hint="Name the product, size and condition, like buyers would search for it.">
        <Input {...control('title')} maxLength={90} />
      </Field>
      <Field id="description" label="Description" error={errors.description} hint="Say how old it is, what works, and what does not.">
        <Textarea {...control('description')} maxLength={2000} className="min-h-36" />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="categoryId" label="Category" error={errors.categoryId}>
          <Select {...control('categoryId')}>
            <option value="">Choose a category</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field id="condition" label="Condition" error={errors.condition}>
          <Select {...control('condition')}>
            <option value="">Choose a condition</option>
            {Object.entries(CONDITION_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        <Field id="price" label="Price in taka" error={errors.price}>
          <Input {...control('price')} type="number" inputMode="numeric" min={MIN_PRICE} max={MAX_PRICE} step={1} />
        </Field>
        <Field id="location" label="Location" error={errors.location}>
          <Input {...control('location')} maxLength={60} placeholder="Mirpur, Dhaka" />
        </Field>
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t pt-5">
        <Button type="submit" size="lg" disabled={isBusy || uploading > 0}>
          {isBusy ? <Spinner /> : null} {listing ? 'Save changes' : 'Send for approval'}
        </Button>
        <p className="text-sm text-muted">An admin checks the listing before buyers can see it.</p>
      </div>
    </form>
  );
}
