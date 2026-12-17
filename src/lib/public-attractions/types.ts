export type PublicAttractionPhoto = {
  id: string;
  name: string;
  province: string;
  city: string;
  description: string;
  url: string;
  alt: string;
  credit: string;
  license: string;
  licenseUrl: string;
  sourcePage: string;
  modification: string;
};

export type DayPhotoSelection = {
  attractionIds: readonly string[];
  // Must refer to a reviewed photo belonging to this day, never an arbitrary URL.
  coverAttractionId?: string;
};

export function selectDayPhotos(selection: DayPhotoSelection, photos: PublicAttractionPhoto[]) {
  const ids = [...new Set(selection.attractionIds)];
  if (selection.coverAttractionId && ids.includes(selection.coverAttractionId)) {
    ids.splice(ids.indexOf(selection.coverAttractionId), 1);
    ids.unshift(selection.coverAttractionId);
  }
  return ids.flatMap(id => {
    const photo = photos.find(p => p.id === id);
    return photo ? [photo] : [];
  }).slice(0, 2);
}
