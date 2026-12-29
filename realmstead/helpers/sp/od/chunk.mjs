import { openGame, sleep } from '../open.mjs';
const { page, browser } = await openGame(process.argv[2], { seed: 4242, draw: false, w: 320, h: 180 });
console.log(await page.evaluate(() => THREE.ShaderChunk.lights_fragment_begin)); console.log('-----'); console.log(await page.evaluate(() => THREE.ShaderChunk.lights_pars_begin)); console.log('-----'); console.log(await page.evaluate(() => THREE.ShaderChunk.shadowmap_pars_fragment)); await browser.close();
