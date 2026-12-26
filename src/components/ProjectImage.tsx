import type { Project } from '@/data/projects';

interface ProjectImageProps {
  image: NonNullable<Project['image']>;
  sizes: string;
  className?: string;
}

export const ProjectImage = ({ image, sizes, className }: ProjectImageProps) => (
  <img
    src={`/projects/${image.file}.webp`}
    srcSet={`/projects/${image.file}-800.webp 800w, /projects/${image.file}.webp 1600w`}
    sizes={sizes}
    width={1600}
    height={image.height}
    alt={image.alt}
    loading="lazy"
    decoding="async"
    className={className}
  />
);
