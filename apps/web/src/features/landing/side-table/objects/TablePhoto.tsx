import { cn } from "@/lib/utils";
import type { PhotoSource } from "./photo-sources";

interface TablePhotoProps {
  photo: PhotoSource;
  className?: string;
}

/** One cut-out photograph. Decorative: the button around it carries the name. */
export function TablePhoto({ photo, className }: TablePhotoProps) {
  return (
    <img
      src={photo.src}
      width={photo.width}
      height={photo.height}
      alt=""
      draggable={false}
      decoding="async"
      className={cn("st-photo block h-auto w-full select-none", className)}
    />
  );
}
