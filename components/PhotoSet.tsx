import { PhotoCarousel } from "@/components/PhotoCarousel";
import { setDisplayPhotos, type PhotoSet } from "@/lib/photos/schema";

/** A photo set (1–4 photos) as a carousel with its caption underneath. */
export function PhotoSetFigure({ set, ratio, sizes, className = "", frameClassName = "" }: { set: PhotoSet; ratio: string; sizes?: string; className?: string; frameClassName?: string }) {
  return (
    <figure className={`m-0 flex flex-col ${className}`}>
      <PhotoCarousel photos={setDisplayPhotos(set)} label={set.caption} ratio={ratio} sizes={sizes} className={frameClassName} />
      <figcaption className="mt-2 text-sm text-muted">{set.caption}</figcaption>
    </figure>
  );
}

/**
 * Life at Texiri: the six slots in a grid, each a carousel with its caption. The first slot spans two columns and
 * two rows from md up. Two columns on phones, three from md.
 */
export function PhotoSetGrid({ sets, label }: { sets: PhotoSet[]; label: string }) {
  return (
    <ul aria-label={label} className="m-0 grid list-none grid-cols-2 gap-x-3 gap-y-5 p-0 md:grid-cols-3">
      {sets.map((s, i) => {
        const big = i === 0;
        return (
          <li key={s.id} className={big ? "col-span-2 flex flex-col md:row-span-2" : "flex flex-col"}>
            <PhotoSetFigure
              set={s}
              className="flex-1"
              frameClassName={big ? "md:min-h-0 md:flex-1" : ""}
              ratio={big ? "aspect-[4/3] md:aspect-auto md:h-full" : "aspect-[4/3]"}
              sizes={big ? "(min-width: 768px) 66vw, 100vw" : "(min-width: 768px) 33vw, 50vw"}
            />
          </li>
        );
      })}
    </ul>
  );
}
