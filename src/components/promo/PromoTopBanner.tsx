import botipromoTopBanner from "@/assets/botipromo-topbanner.png";

export function PromoTopBanner() {
  return (
    <div className="w-full">
      <a href="#" className="block w-full" aria-label="botiPROMO">
        <img
          src={botipromoTopBanner}
          alt="botiPROMO"
          className="block h-[52px] w-full object-cover object-center sm:h-[60px]"
          loading="eager"
          decoding="async"
        />
      </a>
    </div>
  );
}
