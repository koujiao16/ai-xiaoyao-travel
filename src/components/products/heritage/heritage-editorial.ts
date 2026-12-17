export const heritageMealEnglish = [
 ["Not specified in source", "Not specified in source", "Not specified in source"],
 ["Hotel breakfast", "Northern Shaanxi family-style banquet", "Northern Shaanxi lamb specialties"],
 ["Hotel breakfast", "Jingbian regional banquet", "Eight-bowl Shaanxi banquet"],
 ["Hotel breakfast", "Yellow River carp banquet", "Chang'an Da Pai Dang"],
 ["Hotel breakfast", "Qin-themed banquet", "At your own expense · food map provided"],
 ["Hotel breakfast", "Henan tiger-head carp", "Peony banquet · Luoyang water banquet"],
 ["Hotel breakfast", "At your own expense", "Lao Mao Shou Zhua"],
 ["Hotel breakfast", "Not specified in source", "Not specified in source"],
];
export const heritageExperienceEnglish = [
 ["Airport transfer", "Hotel check-in"],
 ["Yucha Grand Canyon", "Northern Shaanxi regional dining"],
 ["Baota Mountain", "Jingbian Wave Valley"],
 ["Hukou Waterfall", "Hanfu styling", "Great Tang All Day Mall"],
 ["Terracotta Warriors", "Xi'an Eternal Love", "High-speed rail to Luoyang"],
 ["Longmen Grottoes", "Shaolin Temple", "Luoyang water banquet"],
 ["Qingming Riverside Landscape Garden", "High-speed rail back to Xi'an"],
 ["Airport departure transfer"],
];
export function nextGalleryIndex(index: number, delta: number, count: number) {
 return count > 0 ? ((index + delta) % count + count) % count : 0;
}
export function toggleHeritageDay(days: number[], day: number) {
 return days.includes(day) ? days.filter(n => n !== day) : [...days, day];
}
