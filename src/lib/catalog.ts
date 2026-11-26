import bagsCollection from "@/assets/bags-collection.webp";
import bagBlack from "@/assets/bag-black.webp";
import bagTan from "@/assets/bag-tan.webp";
import blender from "@/assets/blender.webp";
import steamer from "@/assets/steamer.webp";
import bowls from "@/assets/bowls.webp";
import fan from "@/assets/fan.webp";
import linen from "@/assets/linen-set.webp";

import bagBlue from "@/assets/bag-blue.webp";
import bagYellow from "@/assets/bag-yellow.webp";
import pressComb from "@/assets/press-comb.webp";
import hairCap from "@/assets/hair-cap.webp";
import shirtShortsSet from "@/assets/shirt-shorts-set.webp";
import eggClutch from "@/assets/egg-clutch.webp";
import crystalPouch from "@/assets/crystal-pouch.webp";
import crystalClutch from "@/assets/crystal-clutch.webp";
import tigerNutDrink from "@/assets/tiger-nut-drink.webp";
import zoboDrink from "@/assets/zobo-drink.webp";
import bedPan from "@/assets/bed-pan.webp";
import airFryer from "@/assets/air-fryer.webp";
import pleatedTrousers from "@/assets/pleated-trousers.webp";
import sandalsFlower from "@/assets/sandals-flower.webp";
import slidesRedSole from "@/assets/slides-red-sole.webp";
import sandalsCollection from "@/assets/sandals-collection.webp";
import slidesBlack from "@/assets/slides-black.webp";
import nightwearPurple from "@/assets/nightwear-purple.webp";
import nightwearKitty from "@/assets/nightwear-kitty.webp";
import nightwearBows from "@/assets/nightwear-bows.webp";
import nightwearMelody from "@/assets/nightwear-melody.webp";
import nightwearFloralHearts from "@/assets/nightwear-floral-hearts.webp";
import { FOOTWEAR_SIZES, type FootwearSize } from "@/lib/footwear";

// Owner number 08060723194 in international form (digits only, no +).
export const WHATSAPP_NUMBER = "2348060723194";

export function whatsappLink(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const TIKTOK_URL = "https://www.tiktok.com/@stellamaries62";
export const FACEBOOK_URL = "https://www.facebook.com/share/1CYeSfoQPG/";

export type Category = {
  slug: string; name: string; image: string; tagline: string;
  /** Products in this category are ordered with a shoe-size picker. */
  usesSizes?: boolean;
  /** Added from /admin rather than built in. */
  custom?: boolean;
};
export type Product = {
  id: string; name: string; category: string; image: string;
  description: string; tags: ("new" | "best" | "gift")[];
  availableSizes?: FootwearSize[];
  /** Added from /admin rather than built in. */
  custom?: boolean;
};

export const categories: Category[] = [
  { slug: "bags", name: "Handbags", image: bagsCollection, tagline: "Statement pieces" },
  { slug: "fashion", name: "Fashion", image: linen, tagline: "Effortless sets" },
  { slug: "beauty", name: "Hair & Beauty", image: pressComb, tagline: "Salon at home" },
  { slug: "kitchen", name: "Kitchen", image: steamer, tagline: "Cook beautifully" },
  { slug: "appliances", name: "Appliances", image: blender, tagline: "Everyday helpers" },
  { slug: "drinks", name: "Drinks", image: zoboDrink, tagline: "Chilled & fresh" },
  { slug: "home", name: "Home", image: bedPan, tagline: "Comfort & care" },
  { slug: "footwear", name: "Footwear", image: sandalsCollection, tagline: "Handmade with love", usesSizes: true },
];

export const products: Product[] = [
  { id: "classic-tote-black", name: "Classic Tote & Purse Set — Noir", category: "bags", image: bagBlack, tags: ["new", "best", "gift"],
    description: "A structured tote with gold-ring handles, matching zip purse and detachable strap. Timeless, polished and made to be noticed." },
  { id: "classic-tote-tan", name: "Classic Tote & Purse Set — Caramel", category: "bags", image: bagTan, tags: ["new", "gift"],
    description: "Warm caramel leather-look tote with gold detailing, a matching purse and long strap. Day to evening with ease." },
  { id: "tote-rainbow", name: "Signature Tote — 9 Colours", category: "bags", image: bagsCollection, tags: ["best"],
    description: "Our signature tote in nine beautiful shades. Tell us your colour on WhatsApp and we'll confirm availability." },
  { id: "linen-two-piece", name: "Relaxed Linen Two-Piece", category: "fashion", image: linen, tags: ["new", "best"],
    description: "Breathable linen shirt and wide-leg trousers. Soft, flowing and effortlessly chic. Available in sky blue and blush pink." },
  { id: "pro-blender", name: "Gemat 3-in-1 High Speed Blender", category: "appliances", image: blender, tags: ["best", "gift"],
    description: "Professional grade blender with jug, mini chopper and travel bottle. Smoothies, soups and crushed ice in seconds." },
  { id: "foldable-fan", name: "Foldable Rechargeable Fan", category: "appliances", image: fan, tags: ["new", "gift"],
    description: "Quiet, rechargeable and height-adjustable. Folds flat for travel. In pink, white, green or black." },
  { id: "steamer-pot", name: "Stainless Steel Steamer Pot", category: "kitchen", image: steamer, tags: ["gift"],
    description: "Two-tier stainless steamer with glass lid. Perfect for soups, moi moi, rice and more." },
  { id: "fresh-bowls", name: "Stainless Fresh Bowls — Set of 5", category: "kitchen", image: bowls, tags: ["new", "gift"],
    description: "Five nesting stainless bowls with airtight lids, 10–18cm. Store, serve and gift with confidence." },
  { id: "classic-tote-sky", name: "Classic Tote & Purse Set — Sky", category: "bags", image: bagBlue, tags: ["new"],
    description: "Soft sky blue with gold-ring handles, matching purse and strap. Fresh, feminine and polished." },
  { id: "classic-tote-sunshine", name: "Classic Tote & Purse Set — Sunshine", category: "bags", image: bagYellow, tags: ["best", "gift"],
    description: "A joyful yellow tote with gold detailing, matching purse and long strap. Made to brighten any look." },
  { id: "egg-clutch", name: "Satin Egg Clutch", category: "bags", image: eggClutch, tags: ["new", "gift"],
    description: "A sculptural evening clutch with a gold clasp and chain. In satin and metallic shades — ask for your colour." },
  { id: "crystal-pouch", name: "Crystal Pleated Pouch", category: "bags", image: crystalPouch, tags: ["best"],
    description: "A soft pleated pouch covered in sparkle. Over 15 colours to match every owambe outfit." },
  { id: "crystal-frame-clutch", name: "Crystal Frame Clutch", category: "bags", image: crystalClutch, tags: ["new", "gift"],
    description: "Iridescent crystals, a silver frame and chain strap. Pure evening glamour." },
  { id: "shirt-shorts-set", name: "Textured Shirt & Shorts Set", category: "fashion", image: shirtShortsSet, tags: ["new", "best"],
    description: "Relaxed textured shirt with tailored long shorts. Easy elegance in black, cream and rose." },
  { id: "press-comb", name: "Gold Ceramic Press Comb", category: "beauty", image: pressComb, tags: ["best", "gift"],
    description: "High heat professional press comb with 20 heat settings. Smooth, sleek hair at home." },
  { id: "thermal-hair-cap", name: "Thermal Hair Steamer Cap", category: "beauty", image: hairCap, tags: ["gift"],
    description: "Quilted heat cap for deep conditioning and treatments. Gentle, even warmth with adjustable control." },
  { id: "tiger-nut-drink", name: "Chilled Tiger Nut Drink", category: "drinks", image: tigerNutDrink, tags: ["new", "best"],
    description: "Freshly blended tiger nut drink — naturally sweet, creamy and served well chilled in 75cl bottles. Tell us how many you'd like." },
  { id: "zobo-drink", name: "Chilled Zobo Drink", category: "drinks", image: zoboDrink, tags: ["new", "best"],
    description: "Deep red hibiscus zobo brewed with ginger and pineapple, strained smooth and chilled in 75cl bottles. Naturally refreshing." },
  { id: "waterproof-bed-pan", name: "Waterproof Quilted Bed Pan", category: "home", image: bedPan, tags: ["new", "gift"],
    description: "Quilted waterproof mattress protector that keeps the bed dry and fresh. Breathable, soft and easy to clean." },
  { id: "air-fryer", name: "Sage Green Air Fryer", category: "appliances", image: airFryer, tags: ["new", "best", "gift"],
    description: "Crispy fries, chicken and more with little to no oil. A quiet everyday helper in a soft sage finish." },
  { id: "pleated-trousers", name: "Pleated Wide-Leg Trousers", category: "fashion", image: pleatedTrousers, tags: ["new", "best"],
    description: "Flowing pleated wide-leg trousers with a woven straw belt and gold ring. In blush, white, olive and black." },
  { id: "petal-thong-sandals", name: "Petal Thong Sandals — Yellow & Wine", category: "footwear", image: sandalsFlower, tags: ["new", "best"], availableSizes: FOOTWEAR_SIZES,
    description: "Handmade De Randa thong sandals with sweet petal detailing. Sunny yellow flats and a wine platform pair with gold buckle. Made to order in your size." },
  { id: "woven-slides-red-sole", name: "Woven Slides — Red Sole", category: "footwear", image: slidesRedSole, tags: ["new", "best", "gift"], availableSizes: FOOTWEAR_SIZES,
    description: "Handwoven black slides on a striking red sole. Handmade by De Randa designs — unisex, comfortable and quietly luxurious." },
  { id: "flat-sandals-colours", name: "Handmade Flat Sandals — Many Colours", category: "footwear", image: sandalsCollection, tags: ["best"], availableSizes: FOOTWEAR_SIZES,
    description: "Our handmade flat sandals in a rainbow of colours — pink, green, orange, red, black and more. Tell us your colour and size on WhatsApp." },
  { id: "classic-leather-slides", name: "Classic Leather Slides — Black", category: "footwear", image: slidesBlack, tags: ["new", "gift"], availableSizes: FOOTWEAR_SIZES,
    description: "Clean black leather-look slides, handmade by De Randa designs. An everyday classic for him or her." },
  { id: "nightwear-4in1-purple", name: "4-in-1 Nightwear Set — Lilac", category: "fashion", image: nightwearPurple, tags: ["new", "best"],
    description: "A soft 4-in-1 nightwear set: cami top, shorts, long trousers and a matching bonnet. Same style, more comfort — in a playful lilac print." },
  { id: "nightwear-4in1-kitty", name: "4-in-1 Nightwear Set — Pink Kitty", category: "fashion", image: nightwearKitty, tags: ["new", "gift"],
    description: "The sweetest 4-in-1 nightwear set: cami top, shorts, long trousers and matching bonnet in a pink kitty print. Soft fabric, made for relaxation." },
  { id: "nightwear-4in1-floral-hearts", name: "4-in-1 Nightwear Set — Floral & Hearts", category: "fashion", image: nightwearFloralHearts, tags: ["new", "best"],
    description: "Choose your mood — fresh green floral or soft pink hearts. Each 4-in-1 set includes a cami top, shorts, long trousers and a matching bonnet." },
  { id: "nightwear-bow-pyjamas", name: "Bow Print Pyjama Set — Black & Pink", category: "fashion", image: nightwearBows, tags: ["new"],
    description: "A relaxed black tee with a pink bow, paired with flowing bow-print trousers. Soft, elegant and made for slow mornings." },
  { id: "nightwear-melody-set", name: "My Melody Cami & Shorts Set", category: "fashion", image: nightwearMelody, tags: ["new", "gift"],
    description: "A cute My Melody cami with pink floral shorts and a matching bonnet. Sweet dreams, guaranteed." },
];

export const getProduct = (id: string) => products.find((p) => p.id === id);
