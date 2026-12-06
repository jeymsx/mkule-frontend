import Image from "next/image";

/**
 * The wordmark for the current theme. Both versions render and CSS shows
 * one, so the right logo is there on first paint with no flash. Fills its
 * (positioned, sized) parent.
 */
export default function Logo({ sizes, preload = false }: { sizes: string; preload?: boolean }) {
  return (
    <>
      <Image
        src="/logo-header.png"
        alt="The Manila Collegian home"
        fill
        sizes={sizes}
        className="object-contain dark:hidden"
        preload={preload}
      />
      <Image
        src="/logo-header1.png"
        alt="The Manila Collegian home"
        fill
        sizes={sizes}
        className="object-contain hidden dark:block"
      />
    </>
  );
}
