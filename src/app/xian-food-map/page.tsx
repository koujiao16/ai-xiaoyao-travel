import { pageMetadata } from "@/lib/marketing-seo";
import FoodGuide from './FoodGuide';
export const metadata = pageMetadata("/xian-food-map", "en");

export default function XianFoodMapPage() {
 return <main><FoodGuide /></main>;
}
