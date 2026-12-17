// No network or database access: adversarial response fixtures and real reviewed bytes.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readPublicAttractionPhotos } from '../../src/lib/public-attractions/read';
import { attractionImageAttributions } from "../../src/lib/image-attributions";
import { imageApprovals } from '../../src/lib/public-attractions/approvals';
import { selectDayPhotos } from '../../src/lib/public-attractions/types';
import { heritageAttractionMapping } from '../../src/data/heritage-attraction-mapping';
process.env.NEXT_PUBLIC_SUPABASE_URL='https://fixture.supabase.co';
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY='PUBLIC_TEST_KEY';
const a=imageApprovals[0],bytes=readFileSync('public/images/attractions/'+a.slug+'.webp');
const attribution=attractionImageAttributions.find(p=>p.id===a.slug)!;
let calls:string[]=[];let checks=0;
const row={id:a.id,name:'兵马俑',province:'陕西',city:'西安',published:true,image_url:'https://fixture.supabase.co/storage/v1/object/public/media/test.webp',image_sha256:a.sha256,alt:attribution.nameZh,credit:attribution.credit,license_source:attribution.license,source_page:attribution.sourcePage,license_url:attribution.licenseUrl,modification:attribution.modification,keywords:['quote-prices:PRIVATE_TEST'],notes:'PRIVATE_TEST',secret:'PRIVATE_TEST'};
function mock(overrides:Partial<typeof row>={},tampered=false,rpcAbsent=false){calls=[];global.fetch=(async(input:unknown)=>{
 const url=String(input);calls.push(url);
 if(url.includes('/rpc/')) return rpcAbsent?Response.json({code:'PGRST202'},{status:404}):Response.json([{...row,...overrides}]);
 if(url.includes('/rest/v1/attractions?'))return Response.json([{...row,...overrides}]);
 return new Response(tampered?Buffer.from('unreviewed'):bytes,{headers:{'Content-Type':'image/webp'}});
}) as typeof fetch;}
async function main(){
mock();const photos=await readPublicAttractionPhotos([a.id]);assert.equal(photos.length,1);checks++;
assert(!JSON.stringify(photos).includes('PRIVATE_TEST'));assert.deepEqual(Object.keys(photos[0]).sort(),['id','name','province','city','description','url','alt','credit','license','licenseUrl','sourcePage','modification'].sort());checks++;
mock({},true);assert.equal((await readPublicAttractionPhotos([a.id])).length,0);checks++;
mock({published:false});assert.equal((await readPublicAttractionPhotos([a.id])).length,0);checks++;
mock({image_url:'http://127.0.0.1/internal'});assert.equal((await readPublicAttractionPhotos([a.id])).length,0);assert.equal(calls.length,1);checks++;
mock({image_url:'https://other.supabase.co/storage/v1/object/public/media/test.webp'});assert.equal((await readPublicAttractionPhotos([a.id])).length,0);checks++;
mock({},false,true);assert.equal((await readPublicAttractionPhotos([a.id])).length,1);assert(calls[1].includes('published=eq.true'));assert(!decodeURIComponent(calls[1]).includes('keywords'));checks++;
mock();assert.equal((await readPublicAttractionPhotos(['0b45d0f3-20ff-46f5-b658-29e4516df27a'])).length,0);assert.equal(calls.length,1);checks++;
assert.equal(selectDayPhotos(heritageAttractionMapping[2],photos).length,0);checks++;
const copy={...photos[0],id:'second'};
assert.deepEqual(selectDayPhotos({attractionIds:[a.id,'second'],coverAttractionId:'second'},[photos[0],copy]).map(x=>x.id),['second',a.id]);checks++;
assert.deepEqual(selectDayPhotos({attractionIds:[a.id],coverAttractionId:'not-in-day'},photos).map(x=>x.id),[a.id]);checks++;
assert.equal(selectDayPhotos({attractionIds:[a.id,a.id]},photos).length,1);checks++;
console.log(JSON.stringify({passed:checks,networkAccess:false,databaseWrites:false}));

}
main().catch(e=>{console.error(e);process.exitCode=1});
