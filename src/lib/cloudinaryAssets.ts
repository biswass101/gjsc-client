/**
 * Centralized Cloudinary Asset Directory
 * Synchronized with Cloudinary cloud: soakj9w7
 * Zero host-storage consumption; all assets served via Cloudinary CDN.
 */

export interface CloudinaryAsset {
  src: string;
  width?: number;
  height?: number;
  toString(): string;
}

export function cldAsset(url: string, width = 1200, height = 800): CloudinaryAsset {
  return {
    src: url,
    width,
    height,
    toString: () => url,
  };
}

// Hero & Promotional Banners
export const heroSpring = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546398/glorious_japan_skin_care/banners/banner_sakura_pink.webp", 1920, 1080);
export const heroWhip = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546432/glorious_japan_skin_care/banners/banner_spa_facial.jpg", 1920, 1080);
export const heroSakura = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546410/glorious_japan_skin_care/banners/banner_sakura_fuji.jpg", 1920, 1080);
export const heroSpa = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546433/glorious_japan_skin_care/banners/banner_spa_routine.jpg", 1920, 1080);
export const heroCulture = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546439/glorious_japan_skin_care/banners/banner_bamboo_tokyo.jpg", 1920, 1080);
export const heroSakuraPink = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546421/glorious_japan_skin_care/banners/banner_sakura_bloom.webp", 1920, 1080);
export const heroWithJapaneseGirl = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546429/glorious_japan_skin_care/banners/banner_shiseido_ginza.jpg", 1920, 1080);
export const pujaSale = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546416/glorious_japan_skin_care/banners/banner_sakura_park.jpg", 1920, 1080);
export const sakuraSpa = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546325/glorious_japan_skin_care/products/prod_skincare_set.jpg", 1920, 1080);
export const foamingRitual = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546435/glorious_japan_skin_care/banners/banner_spa_bed.webp", 1920, 1080);
export const cozyRoutine = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546463/glorious_japan_skin_care/editorial/ed_sauna_ritual.webp", 1920, 1080);
export const serenityTrio = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546417/glorious_japan_skin_care/banners/banner_sakura_white.webp", 1920, 1080);
export const serenityTrio1 = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546420/glorious_japan_skin_care/banners/banner_sakura_canopy.webp", 1920, 1080);

// Brand Logos & Thumbnails
export const bGlorious = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546299/glorious_japan_skin_care/products/prod_trio_droppers.webp", 600, 600);
export const bHada = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546293/glorious_japan_skin_care/products/prod_cleanser_bottles.webp", 600, 600);
export const bHikari = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546312/glorious_japan_skin_care/products/prod_sunblock.webp", 600, 600);
export const bKyoto = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546309/glorious_japan_skin_care/products/prod_botanical_dropper.webp", 600, 600);
export const bSakura = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546477/glorious_japan_skin_care/editorial/ed_sakura_buds.jpg", 600, 600);
export const bShiseido = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546396/glorious_japan_skin_care/products/prod_shiseido_collagen.jpg", 600, 600);
export const bSkii = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546308/glorious_japan_skin_care/products/prod_aroma_essence.webp", 600, 600);
export const bYuzu = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546300/glorious_japan_skin_care/products/prod_amber_oil.webp", 600, 600);

// Skin Concern / Type Thumbnails
export const acneImg = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546320/glorious_japan_skin_care/products/prod_charcoal_mask_open.webp", 800, 800);
export const agingImg = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546305/glorious_japan_skin_care/products/prod_aroma_serum_tall.webp", 800, 800);
export const combImg = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546297/glorious_japan_skin_care/products/prod_bach_skincare.webp", 800, 800);
export const spotsImg = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546298/glorious_japan_skin_care/products/prod_dropper_retro.webp", 800, 800);
export const dryImg = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546322/glorious_japan_skin_care/products/prod_cream_texture.webp", 800, 800);
export const hydrImg = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546330/glorious_japan_skin_care/products/prod_skincare_lineup.jpg", 800, 800);
export const normImg = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546433/glorious_japan_skin_care/banners/banner_spa_routine.jpg", 800, 800);
export const oilyImg = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546293/glorious_japan_skin_care/products/prod_cleanser_bottles.webp", 800, 800);
export const pigmImg = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546345/glorious_japan_skin_care/products/prod_cosmetic_oil_sun.jpg", 800, 800);
export const sensImg = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546383/glorious_japan_skin_care/products/prod_baby_shampoo.jpg", 800, 800);

// Catalog Product Imagery
export const i1 = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546298/glorious_japan_skin_care/products/prod_dropper_retro.webp", 800, 800);
export const i2 = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546293/glorious_japan_skin_care/products/prod_cleanser_bottles.webp", 800, 800);
export const i3 = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546309/glorious_japan_skin_care/products/prod_botanical_dropper.webp", 800, 800);
export const i4 = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546322/glorious_japan_skin_care/products/prod_cream_texture.webp", 800, 800);
export const i5 = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546299/glorious_japan_skin_care/products/prod_trio_droppers.webp", 800, 800);
export const i6 = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546314/glorious_japan_skin_care/products/prod_jp_sunscreen.jpg", 800, 800);
export const i7 = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546348/glorious_japan_skin_care/products/prod_facial_mask.jpg", 800, 800);
export const i8 = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546359/glorious_japan_skin_care/products/prod_shampoo_bar.jpg", 800, 800);
export const i9 = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546350/glorious_japan_skin_care/products/prod_soap_bars.webp", 800, 800);
export const i10 = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546318/glorious_japan_skin_care/products/prod_lip_balm_jar.webp", 800, 800);
export const i11 = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546388/glorious_japan_skin_care/products/prod_makeup_palette.webp", 800, 800);
export const i12 = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546325/glorious_japan_skin_care/products/prod_skincare_set.jpg", 800, 800);
export const i13 = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546384/glorious_japan_skin_care/products/prod_beauty_tools.webp", 800, 800);
export const i14 = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546306/glorious_japan_skin_care/products/prod_aroma_serum_set.webp", 800, 800);
export const i15 = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546317/glorious_japan_skin_care/products/prod_sunscreen_pump.jpg", 800, 800);
export const i16 = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546320/glorious_japan_skin_care/products/prod_charcoal_mask_open.webp", 800, 800);

// Editorial & Story Assets
export const story = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546457/glorious_japan_skin_care/editorial/ed_skincare_flatlay.jpg", 1200, 1408);
export const heroRoot = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546398/glorious_japan_skin_care/banners/banner_sakura_pink.webp", 1920, 1080);
export const p1 = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546298/glorious_japan_skin_care/products/prod_dropper_retro.webp", 800, 800);
export const p2 = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546293/glorious_japan_skin_care/products/prod_cleanser_bottles.webp", 800, 800);
export const p3 = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546314/glorious_japan_skin_care/products/prod_jp_sunscreen.jpg", 800, 800);
export const p4 = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546322/glorious_japan_skin_care/products/prod_cream_texture.webp", 800, 800);
export const p5 = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546325/glorious_japan_skin_care/products/prod_skincare_set.jpg", 800, 800);
export const p6 = cldAsset("https://res.cloudinary.com/soakj9w7/image/upload/v1796546309/glorious_japan_skin_care/products/prod_botanical_dropper.webp", 800, 800);

export const PRODUCT_IMAGE_URLS: string[] = [
  i1.src, i2.src, i3.src, i4.src, i5.src, i6.src, i7.src, i8.src,
  i9.src, i10.src, i11.src, i12.src, i13.src, i14.src, i15.src, i16.src
];

/**
 * Universal lookup mapping for all previously local relative paths to Cloudinary CDN URLs.
 */
export const LOCAL_TO_CLOUDINARY_MAP: Record<string, string> = {
  // Hero Banners
  "/hero/Cozy Japanese Skincare Routine.png": cozyRoutine.src,
  "hero/Cozy Japanese Skincare Routine.png": cozyRoutine.src,
  "Cozy Japanese Skincare Routine.png": cozyRoutine.src,

  "/hero/Glorious Japan Skincare Spring Glow.png": heroSpring.src,
  "hero/Glorious Japan Skincare Spring Glow.png": heroSpring.src,
  "Glorious Japan Skincare Spring Glow.png": heroSpring.src,

  "/hero/Japanese Skincare Serenity Trio (1).png": serenityTrio1.src,
  "hero/Japanese Skincare Serenity Trio (1).png": serenityTrio1.src,
  "Japanese Skincare Serenity Trio (1).png": serenityTrio1.src,

  "/hero/Japanese Skincare Serenity Trio.png": serenityTrio.src,
  "hero/Japanese Skincare Serenity Trio.png": serenityTrio.src,
  "Japanese Skincare Serenity Trio.png": serenityTrio.src,

  "/hero/Perfect Whip Fresh Beauty Ritual.png": heroWhip.src,
  "hero/Perfect Whip Fresh Beauty Ritual.png": heroWhip.src,
  "Perfect Whip Fresh Beauty Ritual.png": heroWhip.src,

  "/hero/bright-spa-skincare-commercial-scene.png": heroSpa.src,
  "hero/bright-spa-skincare-commercial-scene.png": heroSpa.src,
  "bright-spa-skincare-commercial-scene.png": heroSpa.src,

  "/hero/hero-japanses-culture-bg.png": heroCulture.src,
  "hero/hero-japanses-culture-bg.png": heroCulture.src,
  "hero-japanses-culture-bg.png": heroCulture.src,

  "/hero/hero-sakura-pink.png": heroSakuraPink.src,
  "hero/hero-sakura-pink.png": heroSakuraPink.src,
  "hero-sakura-pink.png": heroSakuraPink.src,

  "/hero/hero-sakura.png": heroSakura.src,
  "hero/hero-sakura.png": heroSakura.src,
  "hero-sakura.png": heroSakura.src,

  "/hero/hero-with-japanese-girl.png": heroWithJapaneseGirl.src,
  "hero/hero-with-japanese-girl.png": heroWithJapaneseGirl.src,
  "hero-with-japanese-girl.png": heroWithJapaneseGirl.src,

  "/hero/japanese-inspired-foaming-skincare-ritual.png": foamingRitual.src,
  "hero/japanese-inspired-foaming-skincare-ritual.png": foamingRitual.src,
  "japanese-inspired-foaming-skincare-ritual.png": foamingRitual.src,

  "/hero/puja-sale.png": pujaSale.src,
  "hero/puja-sale.png": pujaSale.src,
  "puja-sale.png": pujaSale.src,

  "/hero/sakura-spa-skincare-trio.png": sakuraSpa.src,
  "hero/sakura-spa-skincare-trio.png": sakuraSpa.src,
  "sakura-spa-skincare-trio.png": sakuraSpa.src,

  // Brands
  "assets/brands/glorious-japan.jpg": bGlorious.src,
  "assets/brands/hada-labo.jpg": bHada.src,
  "assets/brands/hikari-beauty.jpg": bHikari.src,
  "assets/brands/kyoto-botanicals.jpg": bKyoto.src,
  "assets/brands/sakura-lab.jpg": bSakura.src,
  "assets/brands/shiseido.jpg": bShiseido.src,
  "assets/brands/sk-ii.jpg": bSkii.src,
  "assets/brands/yuzu-no-mori.jpg": bYuzu.src,

  // Skin
  "assets/skin/acne.jpg": acneImg.src,
  "assets/skin/anti-aging.jpg": agingImg.src,
  "assets/skin/combination.jpg": combImg.src,
  "assets/skin/dark-spots.jpg": spotsImg.src,
  "assets/skin/dry.jpg": dryImg.src,
  "assets/skin/hydration.jpg": hydrImg.src,
  "assets/skin/normal.jpg": normImg.src,
  "assets/skin/oily.jpg": oilyImg.src,
  "assets/skin/pigmentation.jpg": pigmImg.src,
  "assets/skin/sensitive.jpg": sensImg.src,

  // Root Story
  "assets/story.jpg": story.src,
  "story.jpg": story.src,
};

