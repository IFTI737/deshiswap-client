'use client';

import { useEffect, useState, type ChangeEvent } from 'react';
import { Camera } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { Avatar } from './Avatar';

export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_IMAGE_MB = 4;

/** Returns a message when a chosen photo cannot be used. The server checks the real file again. */
export const imageProblem = (file: File): string => {
  if (!IMAGE_TYPES.includes(file.type)) return 'Please choose a JPG, PNG or WebP image';
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) return `The image must be smaller than ${MAX_IMAGE_MB} MB`;
  return '';
};

interface ProfileImagePickerProps {
  name: string;
  image?: string | null;
  file: File | null;
  onChange: (file: File) => void;
  className?: string;
}

export function ProfileImagePicker({ name, image, file, onChange, className }: ProfileImagePickerProps) {
  const [preview, setPreview] = useState<{ file: File; url: string } | null>(null);

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview.url)), [preview]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const chosen = event.target.files?.[0];
    event.target.value = '';
    if (!chosen) return;
    const problem = imageProblem(chosen);
    if (problem) {
      toast.error(problem);
      return;
    }
    setPreview({ file: chosen, url: URL.createObjectURL(chosen) });
    onChange(chosen);
  };

  const shown = file && preview?.file === file ? preview.url : image;

  return (
    <div className={cn('flex items-center gap-4', className)}>
      <Avatar name={name || 'You'} image={shown} className="size-20 text-3xl" />
      <label className="relative inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border bg-surface px-4 text-sm font-semibold hover:border-primary hover:text-primary has-focus-visible:outline-2 has-focus-visible:outline-primary">
        <Camera aria-hidden className="size-4" /> {shown ? 'Change photo' : 'Add photo'}
        <input type="file" accept={IMAGE_TYPES.join(',')} aria-label="Profile photo" onChange={handleChange} className="absolute inset-0 cursor-pointer opacity-0" />
      </label>
    </div>
  );
}
