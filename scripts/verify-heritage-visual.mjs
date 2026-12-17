// Isolated localhost UI regression. No stored profiles, production login, or writes.
// PLAYWRIGHT_MODULE=/tmp/.../playwright/index.mjs node scripts/verify-heritage-visual.mjs
import fs from 'node:fs';
import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({ headless:true, executablePath:process.env.TEST_CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const out='docs/reviews/heritage-final-visual';fs.mkdirSync(out,{recursive:true});
const context=await browser.newContext({viewport:{width:1440,height:1120},deviceScaleFactor:1,reducedMotion:'no-preference'});
const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
const url='http://localhost:3000/zh/products/shaanxi-henan-heritage-8d';
const result={status:"running",startedAt:new Date().toISOString(),buildId:fs.existsSync(".next/BUILD_ID")?fs.readFileSync(".next/BUILD_ID","utf8").trim():"development",environment:"isolated localhost Chromium; no stored profile",mutatingBusinessRequests:false,screenshots:[],autoplay:[],checks:[],errors};
const check=(name,details={})=>{result.checks.push({name,passed:true,...details});console.log('PASS',name)};
const ready=p=>p.waitForFunction(()=>document.querySelector('[data-gallery]')?.getAttribute('data-ready')==='true');
const root=()=>page.locator('[data-gallery="heritage"]');
const active=()=>root().getAttribute('data-active-index');
async function waitIndex(i){await page.waitForFunction(i=>document.querySelector('[data-gallery]')?.getAttribute('data-active-index')===String(i),i,{timeout:30000});}
async function shot(name,locator){
 const file=`${out}/${name}.png`;
 if(locator){
  await locator.evaluate(el=>Promise.all(el.getAnimations({subtree:true}).map(a=>a.finished.catch(()=>{}))));
  const original=page.viewportSize(),before=await locator.boundingBox();
  await page.setViewportSize({width:original.width,height:Math.max(original.height,Math.ceil(before.height+260))});
  await locator.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
  await locator.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode().catch(()=>{}))));
  const b=await locator.boundingBox(),x=Math.max(0,b.x-60),y=Math.max(0,b.y-14);
  await page.screenshot({path:file,animations:'disabled',clip:{x,y,width:Math.min(original.width-x,b.width+74),height:b.height+28}});
  await page.setViewportSize(original);
 }else await page.screenshot({path:file,animations:'disabled'});
 result.screenshots.push(file);
}
try {
 await page.goto(url,{waitUntil:'domcontentloaded'});await root().waitFor();await ready(page);
 await page.mouse.move(1420,1050);
 await page.waitForFunction(()=>{const img=document.querySelector('[data-gallery] button img');return img?.complete&&img.naturalWidth>0;});
 assert((await page.locator('[data-gallery] button img').first().getAttribute('alt')).includes('Terracotta'));check('First image is verified Terracotta photo');
 assert.equal(await page.locator('dialog img').count(),0);check('Large full-gallery photos are not mounted before opening');
 const box=await root().locator(':scope > div[data-count]').boundingBox();
 const count=await root().locator('button[aria-pressed]').count();
 if(!process.env.SKIP_AUTOPLAY) {
 result.autoplay.push({index:0,at:Date.now()});
 // Observe all real 6-second ticks, including last -> first. No accelerated timers.
 for(let step=1;step<=count;step++){
  await waitIndex(step%count);
  const b=await root().locator(':scope > div[data-count]').boundingBox();assert.equal(b.height,box.height);
  const pressed=await root().locator('button[aria-pressed="true"]').getAttribute('aria-label');assert(pressed.includes(`图片 ${step%count+1}:`));
  result.autoplay.push({index:step%count,at:Date.now(),height:b.height});
  if(step%3===0)console.log('AUTOPLAY',step,'/',count);
 }
 check('Complete real-time automatic loop, numbering and thumbnails synchronized',{photos:count});
 } else {const previous=JSON.parse(fs.readFileSync(`${out}/verification.json`,'utf8'));result.autoplay=previous.autoplay;assert(result.autoplay.length>=count+1);check('Prior recorded complete real-time automatic loop',{photos:count});}
 await root().getByRole('button',{name:'放大当前图片',exact:true}).hover();await page.waitForFunction(()=>{const g=document.querySelector('[data-gallery]');return g?.dataset.autoplay==='paused'&&g.dataset.activeIndex===g.dataset.requestedIndex});const held=await active();await page.waitForTimeout(6500);assert.equal(await active(),held);check('Hover pauses autoplay');
 await root().locator('button[aria-pressed]').nth(4).click();await waitIndex(4);await page.mouse.move(1420,1050);await page.locator('h1').click();await page.waitForTimeout(6500);assert.equal(await active(),'4');check('Manual selection remains paused');
 await root().getByRole('button',{name:'放大当前图片',exact:true}).click();assert(await page.getByRole('dialog').isVisible());assert.equal(await root().getAttribute('data-autoplay'),'paused');await page.keyboard.press('ArrowRight');await waitIndex(5);await page.keyboard.press('Escape');assert(!await page.getByRole('dialog').isVisible());check('Full gallery, keyboard next, Escape and autoplay pause');
 await root().locator('button[aria-pressed]').first().click();await waitIndex(0);await page.locator('h1').click();await page.goto(url,{waitUntil:'domcontentloaded'});await ready(page);await page.locator('[data-gallery] button img').first().evaluate(i=>i.decode());await shot('gallery-desktop');
 await page.getByRole('button',{name:'全部展开',exact:true}).click();
 for(const day of [3,4,5,6]){
  const card=page.locator(`#heritage-day-${day}`);await card.scrollIntoViewIfNeeded();
  const expected={3:['Baota'],4:['Hukou','Great Tang'],5:['Terracotta','City Wall'],6:['Longmen']}[day];
  const alts=await card.locator('figure img').evaluateAll(imgs=>imgs.map(i=>i.alt));for(const name of expected)assert(alts.some(s=>s.includes(name)));
  await card.locator('figure img').first().evaluate(img=>img.decode());
  const shadow=await card.locator(':scope > div').evaluate(el=>getComputedStyle(el).boxShadow);assert.notEqual(shadow,'none');
  await shot(`day-${String(day).padStart(2,'0')}`,card);
 }
 assert.equal(await page.locator('#heritage-day-2 img[alt*="Yucha"]').count(),0);assert.equal(await page.locator('#heritage-day-7 img[alt*="Millennium"]').count(),0);check('Daily UUID mapping, white-card shadow and missing-image text layouts');
 await page.getByRole('button',{name:'全部折叠',exact:true}).click();assert.equal(await page.locator('#daily-program button[aria-expanded="true"]').count(),0);
 await page.locator('#heritage-day-4-trigger').click();assert.equal(await page.locator('#heritage-day-4-trigger').getAttribute('aria-expanded'),'true');
 await page.getByRole('button',{name:'简略行程',exact:true}).click();assert.equal(await page.locator('#heritage-day-4 img').count(),0);await page.getByRole('button',{name:'详细行程',exact:true}).click();assert((await page.locator('#heritage-day-4 img').count())>0);check('Single-day / expand all / collapse all / simple-detailed controls');
 for(const width of [768,390]){
  await page.setViewportSize({width,height:1000});await page.goto(url,{waitUntil:'domcontentloaded'});await root().waitFor();await ready(page);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.locator('#heritage-day-4-trigger').click();await page.locator('#heritage-day-4-panel img').first().evaluate(img=>img.decode());assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await shot(width===390?'day-04-mobile':'day-04-tablet',page.locator('#heritage-day-4'));
  if(width===390){await page.goto(url,{waitUntil:'domcontentloaded'});await root().waitFor();await ready(page);await page.mouse.move(389,999);await shot('gallery-mobile');}
  check(`Responsive ${width}px has no page overflow`);
 }
 // A real touch sequence in a separate no-login mobile context.
 const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
 const touchPage=await mobile.newPage();await touchPage.goto(url,{waitUntil:'domcontentloaded'});await touchPage.locator('[data-gallery]').waitFor();await ready(touchPage);
 const collage=touchPage.locator('[data-gallery]>div[data-count]');await collage.scrollIntoViewIfNeeded();const r=await collage.boundingBox();
 const cdp=await mobile.newCDPSession(touchPage);const y=r.y+Math.min(100,r.height/2),x=r.x+r.width-30;
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
 for(let s=1;s<=5;s++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-s*35,y}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await touchPage.waitForFunction(()=>document.querySelector('[data-gallery]')?.getAttribute('data-active-index')==='1');check('Mobile real touch swipe selects next photo');
 assert.equal(await touchPage.locator('[data-gallery]').getAttribute('data-autoplay'),'paused');await touchPage.waitForTimeout(6500);assert.equal(await touchPage.locator('[data-gallery]').getAttribute('data-active-index'),'1');check('Reduced-motion disables automatic playback');await mobile.close();
 await page.setViewportSize({width:1440,height:1120});await page.goto('http://localhost:3000/products/shaanxi-henan-heritage-8d',{waitUntil:'domcontentloaded'});await root().waitFor();await ready(page);await page.mouse.move(1420,1050);await root().locator('button[aria-pressed]').nth(2).click();await waitIndex(2);
 assert((await page.locator('h1').innerText()).includes('Shaanxi & Henan'));await page.locator('#heritage-day-4-trigger').click();assert((await page.locator('#heritage-day-4-panel').innerText()).includes('Yellow River carp'));check('English product, meals, gallery and itinerary');await page.goto('http://localhost:3000/products/shaanxi-henan-heritage-8d',{waitUntil:'domcontentloaded'});await root().waitFor();await ready(page);await shot('gallery-english');
 // Delay and fail real image requests in an isolated test context, never production.
 const fault=await browser.newContext({viewport:{width:1440,height:1120},reducedMotion:'no-preference'});const gate=await fault.newPage();let release,interceptHit;const gotIntercept=new Promise(resolve=>interceptHit=resolve);const heldRequest=new Promise(r=>release=r);let intercepted=false;
 await gate.route('**/_next/image?*',async route=>{const u=new URL(route.request().url());if(u.searchParams.get('url')?.includes('hukou')&&Number(u.searchParams.get('w'))>=600){intercepted=true;interceptHit();await heldRequest;}await route.continue();});
 await gate.goto(url,{waitUntil:'domcontentloaded'});await gate.locator('[data-gallery]').waitFor();await ready(gate);await gate.locator('[data-gallery] button img').first().evaluate(img=>img.decode());await gate.locator('[data-gallery] button[aria-pressed]').nth(1).click();await gotIntercept;await gate.waitForFunction(()=>document.querySelector('[data-gallery] [data-photo-state]')?.getAttribute('data-photo-state')==='loading');
 assert.equal(await gate.locator('[data-gallery]').getAttribute('data-active-index'),'0');const old=await gate.locator('[data-gallery] [data-photo-state] img').first().evaluate(i=>({loaded:i.complete&&i.naturalWidth>0,opacity:getComputedStyle(i.parentElement).opacity}));assert(old.loaded);assert.equal(old.opacity,'1');assert(intercepted);release();
 await gate.waitForFunction(()=>document.querySelector('[data-gallery] [data-photo-state]')?.getAttribute('data-photo-state')==='fading');
 const fade=await gate.locator('[data-gallery] [data-photo-state]').first().evaluate(el=>({layers:el.children.length,duration:getComputedStyle(el.children[1]).transitionDuration,loaded:[...el.querySelectorAll('img')].every(i=>i.complete&&i.naturalWidth>0)}));assert.equal(fade.layers,2);assert.equal(fade.duration,'0.9s');assert(fade.loaded);
 await gate.waitForFunction(()=>document.querySelector('[data-gallery]')?.getAttribute('data-active-index')==='1');check('Next image decoded before real 900ms two-layer transition, no empty frame');await fault.close();
 const failure=await browser.newContext({viewport:{width:1440,height:1120},reducedMotion:'no-preference'});const failurePage=await failure.newPage();let failedRequest=false;
 await failurePage.route('**/_next/image?*',async route=>{const u=new URL(route.request().url());if(u.searchParams.get('url')?.includes('longmen')&&Number(u.searchParams.get('w'))>=600){failedRequest=true;await route.fulfill({status:404,body:'Test image unavailable'});}else await route.continue();});
 await failurePage.goto(url,{waitUntil:'domcontentloaded'});await ready(failurePage);await failurePage.locator('[data-gallery] button img').first().evaluate(img=>img.decode());const rejectedImage=failurePage.waitForResponse(r=>{const u=new URL(r.url());return u.pathname==='/_next/image'&&u.searchParams.get('url')?.includes('longmen')&&Number(u.searchParams.get('w'))>=600&&r.status()===404;});await failurePage.locator('[data-gallery] button[aria-pressed]').nth(2).click();await rejectedImage;
 await failurePage.waitForFunction(()=>{const g=document.querySelector('[data-gallery]');return g?.dataset.activeIndex==='0'&&g.dataset.requestedIndex==='0'});assert(failedRequest);
 assert((await failurePage.locator('[data-gallery] [data-photo-state] img').first().getAttribute('alt')).includes('Terracotta'));check('Failed next image preserves current verified photo');await failure.close();
 assert.deepEqual(errors,[]);check('No uncaught page errors');
 result.status='passed';
} catch(error) {
 result.status='failed';result.failure=error.message;throw error;
} finally {
 result.finishedAt=new Date().toISOString();
 fs.writeFileSync(`${out}/verification.json`,JSON.stringify(result,null,2)+'\n');await browser.close();
}
console.log('DONE',result.checks.length,'checks',result.screenshots.length,'screenshots');
