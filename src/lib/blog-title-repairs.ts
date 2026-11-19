/** Only recorded malformed titles are repaired; all other editorial text passes through. */
const REPAIRS: Record<string, { before: string; after: string }> = {
  'cost-to-kit-out-a-new-car-in-nigeria': { before: 'How Much Does It Cost to Kit Out a New Car in Nigeria? A Real-Pri | Ca', after: 'How Much Does It Cost to Kit Out a New Car in Nigeria? A Real-Price Breakdown | CarAccessories.ng' },
  'family-car-organisation-accessories-for-school-runs-and-weekend-trips': { before: 'Car Accessories for Families and New Parents in Nigeria | CarAccessori', after: 'Car Accessories for Families and New Parents in Nigeria | CarAccessories.ng' },
  'first-car-accessories-new-car-owners-must-have': { before: 'The First Car Accessories New Car Owners Must Have in Nigeria | CarAcc', after: 'The First Car Accessories New Car Owners Must Have in Nigeria | CarAccessories.ng' },
  'how-to-know-if-a-car-accessory-will-fit-your-car': { before: 'How to Choose Car Accessories That Fit Your Vehicle in Nigeria | CarAc', after: 'How to Choose Car Accessories That Fit Your Vehicle in Nigeria | CarAccessories.ng' },
  'reverse-camera-vs-parking-sensors-which-upgrade-suits-your-car': { before: 'Car Accessories That Make Parking Easier in Nigeria | CarAccessories.n', after: 'Car Accessories That Make Parking Easier in Nigeria | CarAccessories.ng' },
};
export function repairBlogTitle(slug: string, title: string) {
  const repair = REPAIRS[slug];
  return repair?.before === title ? repair.after : title;
}