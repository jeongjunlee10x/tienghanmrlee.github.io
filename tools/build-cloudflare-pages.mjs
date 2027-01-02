/**
 * MR LEE — optional Cloudflare Pages static export.
 *
 * Run: node tools/build-cloudflare-pages.mjs
 * Cloudflare Pages: production branch main, build command above, output dist.
 *
 * The GitHub Pages source is never modified; only an untracked /dist directory
 * is created. Existing /tienghanmrlee.github.io/ URLs are rewritten in that
 * output, while source HTML/JS and the old GitHub URL remain unchanged.
 */
import { readdir, lstat, mkdir, copyFile, readFile, writeFile, rm } from 'node:fs/promises';
import { join, relative, resolve, dirname, extname, basename, sep } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

import {buildSchools} from './universities.mjs';
import {campusPages} from "./campus-pages.mjs";
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// Ship both card faces and their 3D styles as one versioned stylesheet.
// Do not let a cached parent stylesheet omit a newly imported interaction.
const unifiedPath = 'assets/mrlee-ui2027/v3-unified.css';
const motion = await readFile(join(root, 'assets/studio/motion.css'), 'utf8');
const unified = await readFile(join(root, unifiedPath), 'utf8');
const bundle = unified.replace(/^@import url\("\.\.\/studio\/motion\.css[^"]*"\);\s*/, '');
if (bundle === unified) throw new Error('Expected the motion import in the unified stylesheet');
const joinedCSS = bundle + '\n' + motion;
const styleVersion = createHash('sha256').update(joinedCSS).digest('hex').slice(0, 16);
const out = join(root, 'dist');
const excludedDirs = new Set([
  '.git','.github','.vscode','.idea','node_modules','dist','archive',
  'tools','docs','desktop','scripts','leaderboard-functions','functions','supabase',
  'coverage','artifacts','.cache','.wrangler'
]);
const allowedExt = new Set([
  '.html','.htm','.css','.js','.mjs','.json','.geojson','.webmanifest',
  '.csv','.xml','.txt','.mp3','.wav','.mp4','.webm','.ogg','.webp','.png',
  '.jpg','.jpeg','.gif','.avif','.ico','.svg','.pdf','.woff','.woff2',
  '.ttf','.otf','.vtt','.srt','.gltf','.glb','.bin'
]);
const textExt = new Set(['.html','.htm','.js','.mjs','.json','.css','.xml','.webmanifest']);
const denyName = /(?:^\.(?!well-known)|(?:^|[-_.])(?:secret|credentials|private-key|service-account)(?:[-_.]|$)|\.env(?:\.|$)|\.(?:pem|key|p12|pfx|sqlite|db|bak|zip|sql|rules|ps1|cmd|md)$)/i;
const oldOrigin = 'https://jeongjunlee10x.github.io/tienghanmrlee.github.io';
const oldRoot = '/tienghanmrlee.github.io/';
// Keep canonical links on the stable production domain even when Cloudflare
// builds a preview URL. Only MRLEE_SITE_ORIGIN may override it after domain setup.
const configuredOrigin = String(process.env.MRLEE_SITE_ORIGIN ||
  'https://mrlee-b6a.pages.dev').replace(/\/+$/,'');
// Cloudflare assigned mrlee-b6a.pages.dev; preserve the legacy mistaken dashboard
// value until an administrator edits it, without modifying the GitHub site.
const origin = configuredOrigin === 'https://mrlee.pages.dev'
  ? 'https://mrlee-b6a.pages.dev' : configuredOrigin;
if(!/^https:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(origin)){
 throw new Error('Invalid MRLEE_SITE_ORIGIN / CF_PAGES_URL: use an https:// origin without path');
}

// Search engines and social crawlers should see one stable, public URL
// for each page explicitly listed in the sitemap, on the Cloudflare output only.
const sourceSitemap=await readFile(join(root,'sitemap.xml'),'utf8');
const sourceUrls=[...sourceSitemap.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)]
  .map(match=>match[1].trim());
if(!sourceUrls.length)throw new Error('Source sitemap.xml contains no URLs');
const sourceOrigin=new URL(sourceUrls[0]).origin;
const sitemapPages=[...new Set(sourceUrls.map(href=>{
 const url=new URL(href);
 if(url.origin!==sourceOrigin||url.search||url.hash){
  throw new Error('Invalid source sitemap URL: '+href);
 }
 return decodeURI(url.pathname).replace(/^\/+/, '');
}))];
if(!sitemapPages.includes(''))throw new Error('Source sitemap must include homepage');
const seoPaths=new Set(sitemapPages.map(p=>p||'index.html'));
// Cloudflare Pages redirects .html requests to extensionless URLs. Keep all
// public canonical signals on the final URL, while GitHub source stays intact.
const publicPath = pathname => pathname.replace(/(?:^|\/)index\.html$/, '/').replace(/^\//, '').replace(/\.html$/, '');
function normalizePublicSeoUrls(html){
 for(const pathname of seoPaths){
  const from=origin+'/'+pathname;
  const to=origin+'/'+publicPath(pathname);
  html=html.replaceAll(from+'"',to+'"').replaceAll(from+"'",to+"'")
   .replaceAll(from+'#',to+'#');
 }
 return html;
}

const authSource=await readFile(join(root,'auth-status.js'),'utf8');
const protectedMatch=authSource.match(/const MRLEE_PROTECTED_PAGES = new Set\((\[[\s\S]*?\])\);/);
if(!protectedMatch)throw new Error('Protected lesson page list not found; refusing unsafe SEO build');
const privatePaths=new Set([
 ...JSON.parse(protectedMatch[1]),
 'admin.html','dang-nhap.html','mrlee-game-arena.html'
]);
for(const path of seoPaths){
 if(privatePaths.has(path))throw new Error('Private page must not be in sitemap: '+path);
}
// Robots metadata is not an authentication mechanism: actual access stays
// enforced by the existing application guard and backend permissions.
function protectSearchIndex(html,pathname){
 if(!privatePaths.has(pathname)||!/<\/head>/i.test(html))return html;
 const robotsTags=html.match(/<meta\b(?=[^>]*\bname\s*=\s*["']robots["'])[^>]*>/gi)||[];
 if(robotsTags.some(tag=>/noindex/i.test(tag)))return html;
 return html.replace(/<\/head>/i,'<meta name="robots" content="noindex,follow">\n</head>');
}
function addBrandStructuredData(html,pathname){
 if(pathname!=='index.html'||!/<\/head>/i.test(html))return html;
 if(/data-mrlee-brand-jsonld/.test(html))return html;
 const graph={
  '@context':'https://schema.org',
  '@graph':[
   {'@type':'Organization','@id':origin+'/#organization',
    'name':'Tiếng Hàn MR LEE','url':origin+'/',
    'logo':origin+'/assets/branding/logo-mrlee.png',
    'sameAs':['https://www.tiktok.com/@hankuc_chemi']},
   {'@type':'WebSite','@id':origin+'/#website',
    'name':'Tiếng Hàn MR LEE','url':origin+'/',
    'inLanguage':'vi-VN','publisher':{'@id':origin+'/#organization'}}
  ]
 };
 const json=JSON.stringify(graph).replace(/</g,'\\u003c');
 return html.replace(/<\/head>/i,
  '<script type="application/ld+json" data-mrlee-brand-jsonld="v1">'+json+'</script>\n</head>');
}

// Editorial pages are public HTML (not login-gated lessons). Describe their
// real content without claiming courses, reviews, dates or search enhancements.
const articleGuides=new Set([
 'bang-chu-cai-tieng-han-hangul.html',
 'so-dem-tieng-han.html',
 'phan-biet-e-va-eseo.html',
 'topik-ii-viet-cau-53.html',
 'topik-ii-viet-cau-54.html',
 'gioi-thieu-ban-than-phong-van-tieng-han.html',
 'huong-dan-hoc-tieng-han.html',
 'lo-trinh-so-cap-1.html','lo-trinh-so-cap-2.html',
 'lo-trinh-trung-cap-1.html','lo-trinh-trung-cap-2.html',
 'lo-trinh-cao-cap-1.html','lo-trinh-cao-cap-2.html',
 'huong-dan-on-thi-topik-i.html','huong-dan-on-thi-topik-ii.html',
 'ngu-phap-tieng-han-co-ban.html',
 'cau-hoi-phong-van-du-hoc-han-quoc.html'
]);
function addEditorialStructuredData(html,pathname){
 if(!articleGuides.has(pathname)||!/<\/head>/i.test(html))return html;
 if(/data-mrlee-editorial-jsonld=/.test(html))return html;
 const url=origin+'/'+pathname;
 const headline=(html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]||'')
   .split(' | ')[0].trim();
 const descTag=html.match(/<meta\b(?=[^>]*\bname\s*=\s*["']description["'])[^>]*>/i)?.[0]||'';
 const description=descTag.match(/\bcontent\s*=\s*(["'])([\s\S]*?)\1/i)?.[2]||'';
 if(!headline||!description)throw new Error('Editorial guide lacks title/description: '+pathname);
 const breadcrumb=[{name:'Trang chủ',url:origin+'/'}];
 if(pathname.startsWith('lo-trinh-')){
  breadcrumb.push({name:'Lộ trình học tiếng Hàn',url:origin+'/huong-dan-hoc-tieng-han.html'});
 }else if(pathname.startsWith('huong-dan-on-thi-topik-')){
  breadcrumb.push({name:'Luyện thi TOPIK',url:origin+'/kiem-tra-topik.html'});
 }
 breadcrumb.push({name:headline,url});
 const schema={'@context':'https://schema.org','@graph':[
  {'@type':'Article','@id':url+'#article',
   'headline':headline,'description':description,'inLanguage':'vi-VN',
   'mainEntityOfPage':{'@type':'WebPage','@id':url},
   'author':{'@id':origin+'/#organization'},
   'publisher':{'@id':origin+'/#organization'}},
  {'@type':'BreadcrumbList','@id':url+'#breadcrumb',
   'itemListElement':breadcrumb.map((b,i)=>({
    '@type':'ListItem','position':i+1,'name':b.name,'item':b.url
   }))}
 ]};
 const serialized=JSON.stringify(schema).replace(/</g,'\\u003c');
 return html.replace(/<\/head>/i,
  '<script type="application/ld+json" data-mrlee-editorial-jsonld="v1">'+serialized+'</script>\n</head>');
}
const escapeMeta = text => String(text).replace(/&(?!(?:#\d+|#x[0-9a-f]+|[a-z][a-z0-9]+);)/gi,'&amp;')
  .replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function enhanceSeoHead(html,pathname){
 if(!seoPaths.has(pathname)||!/<\/head>/i.test(html))return html;
 const url=origin+'/'+(pathname==='index.html'?'':pathname);
 const title=html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim()||'Tiếng Hàn MR LEE';
 const descriptionTag=html.match(/<meta\b(?=[^>]*\bname\s*=\s*["']description["'])[^>]*>/i)?.[0]||'';
 const description=descriptionTag.match(/\bcontent\s*=\s*(["'])([\s\S]*?)\1/i)?.[2]?.trim()||'';
 const tags=[];
 const add=(pattern,tag)=>{if(!pattern.test(html))tags.push(tag);};
 add(/<link\b(?=[^>]*\brel\s*=\s*["']canonical["'])[^>]*>/i,
   `<link rel="canonical" href="${url}">`);
 add(/<meta\b(?=[^>]*\bproperty\s*=\s*["']og:type["'])[^>]*>/i,
   '<meta property="og:type" content="website">');
 add(/<meta\b(?=[^>]*\bproperty\s*=\s*["']og:site_name["'])[^>]*>/i,
   '<meta property="og:site_name" content="Tiếng Hàn MR LEE">');
 add(/<meta\b(?=[^>]*\bproperty\s*=\s*["']og:locale["'])[^>]*>/i,
   '<meta property="og:locale" content="vi_VN">');
 add(/<meta\b(?=[^>]*\bproperty\s*=\s*["']og:title["'])[^>]*>/i,
   `<meta property="og:title" content="${escapeMeta(title)}">`);
 if(description)add(/<meta\b(?=[^>]*\bproperty\s*=\s*["']og:description["'])[^>]*>/i,
   `<meta property="og:description" content="${escapeMeta(description)}">`);
 add(/<meta\b(?=[^>]*\bproperty\s*=\s*["']og:url["'])[^>]*>/i,
   `<meta property="og:url" content="${url}">`);
 add(/<meta\b(?=[^>]*\bproperty\s*=\s*["']og:image["'])[^>]*>/i,
   `<meta property="og:image" content="${origin}/assets/branding/logo-mrlee.png">`);
 add(/<meta\b(?=[^>]*\bname\s*=\s*["']twitter:card["'])[^>]*>/i,
   '<meta name="twitter:card" content="summary_large_image">');
 return html.replace(/<\/head>/i,tags.join('\n')+'\n</head>');
}

const maxFiles = 19500; // safety headroom below Cloudflare Free's 20,000 files
const maxFileBytes = 25*1024*1024;
// Retired October PNG source previews are not referenced in the current site.
// Original files remain available in GitHub; only their Cloudflare copies are skipped.
const unusedSourceImages=new Set([
 ...Array.from({length:9},(_,i)=>`images/${i+1}.png`),
 'images/tourism-map/source/mrlee-korea-tourism-map-original.png'
]);
const skippedSourceImages=[];
const oldLogoPath='images/logo.png';
const officialLogoPath='assets/branding/logo-mrlee.png';
// The retired alias is byte-identical to our official mascot PNG.
// Fail closed if it changes, rather than accidentally redirecting a different image.
const [legacyLogo,officialLogo]=await Promise.all([
 readFile(join(root,oldLogoPath)),readFile(join(root,officialLogoPath))
]);
if(!legacyLogo.equals(officialLogo)){
 throw new Error('Cannot deduplicate logo: legacy and approved branding files differ');
}
let skippedRedirectLogoBytes=0;
const input=[];
async function scan(folder){
 for(const ent of await readdir(folder,{withFileTypes:true})){
  if(ent.name.startsWith('.') && ent.name!=='.well-known')continue;
  const abs=join(folder,ent.name);
  if(ent.isSymbolicLink())throw new Error('Symlinks are not allowed: '+relative(root,abs));
  if(ent.isDirectory()){
   if(excludedDirs.has(ent.name))continue;
   await scan(abs);
  }else if(ent.isFile()){
   const ext=extname(ent.name).toLowerCase();
   const rel=relative(root,abs);
   if(!allowedExt.has(ext)||denyName.test(ent.name))continue;
   const st=await lstat(abs);
   if(unusedSourceImages.has(rel.split(sep).join('/'))){
    skippedSourceImages.push({rel,size:st.size});
    continue;
   }
   if(rel.split(sep).join('/')===oldLogoPath){
    skippedRedirectLogoBytes=st.size; // original is retained on GitHub
    continue;
   }
   if(st.size>maxFileBytes)throw new Error('Cloudflare Pages 25 MiB file limit: '+rel);
   input.push({abs,rel,ext,size:st.size});
  }
 }
}
await scan(root);
// Fail closed: never omit an image if the source website actually references it.
for(const item of input){
 if(!textExt.has(item.ext)&&!['.svg','.txt'].includes(item.ext))continue;
 const body=await readFile(item.abs,'utf8');
 for(const original of unusedSourceImages){
  if(body.includes(original))throw new Error(
   'Cannot exclude a referenced source image: '+original+' in '+item.rel);
 }
}
if(input.length>maxFiles)throw new Error('Free Pages file count unsafe: '+input.length+'/'+maxFiles);
if(!input.some(x=>x.rel==='index.html'))throw new Error('Homepage index.html missing');
for(const essential of ['hoc-tieng-han.html','hoc-theo-bai.html','kiem-tra-topik.html',
 'mrlee-bai-tap-pro.html','van-hoa-han-quoc.html','admin.html','auth-guard.js']){
 if(!input.some(x=>x.rel===essential))throw new Error('Missing site route: '+essential);
}

// Limit concurrent file reads/copies to avoid exhausting CI file descriptors.
await rm(out,{recursive:true,force:true});
await mkdir(out,{recursive:true});
const queue=input.slice();
const renderCampus=campusPages(await readFile(join(root,"index.html"),"utf8"),JSON.parse(await readFile(join(root,"mrlee-pro-lessons.json"),"utf8")));
const workers=Array.from({length:16},async()=>{
 while(queue.length){
  const item=queue.pop();
  if(!item)break;
  const target=join(out,item.rel);
  await mkdir(dirname(target),{recursive:true});
  if(!textExt.has(item.ext)){
   await copyFile(item.abs,target);
   continue;
  }
  const original=item.rel===unifiedPath ? joinedCSS : await readFile(item.abs,'utf8');
  let next=original.replaceAll(oldOrigin+'/',origin+'/')
                   .replaceAll(oldOrigin,origin)
                   // A GitHub Release contains the repository name, not a Pages base path.
                   .replaceAll(oldRoot,(match,pos,text)=>text.slice(0,pos).endsWith('https://github.com/jeongjunlee10x')?match:'/');
  if(item.ext==='.html'&&!item.rel.includes('/')&&!/^(admin|google|404|dang-nhap|auth-|reset-|oauth|ai-mrlee)/.test(item.rel)&&next.includes('</body>')&&!next.includes('assets/quest/quest.js')){
    next=next.replace(/<script[^>]+assets\/mrlee-score-v12\/widget\.js[^>]*><\/script>/g,'')
      .replace('</body>','<script type="module" src="assets/quest/quest.js"></script></body>');
  }
  if(item.ext==='.html'&&!item.rel.includes('/')&&!/^(admin|google|404|dang-nhap|auth-|reset-|oauth|ai-mrlee)/.test(item.rel)&&next.includes('</head>')&&next.includes('</body>')){
    next=next.replace('</head>','<link rel="stylesheet" href="assets/compact/menu.css"></head>')
      .replace('</body>','<script defer src="assets/compact/menu.js"></script></body>');
  }
  // One shared controller per HTML page. Leave verification documents untouched.
  if(item.ext==='.html'&&!item.rel.includes('/')&&/<head[\s>]/i.test(next)&&/<body[\s>]/i.test(next)&&!next.includes('assets/mrlee-motion/core.js')){
    next=next.replace(/<\/head>/i,'<link rel="stylesheet" href="assets/mrlee-motion/motion.css?v=20261230"><script defer src="assets/mrlee-motion/core.js?v=20261230"></script></head>');
  }
  if(item.ext===".html"){
   next=renderCampus(next,item.rel);
   if(!item.rel.includes("/")&&/^game-/.test(item.rel)){
    next=next.replace('</head>','<link rel="stylesheet" href="/assets/arena/game-mode.css"><script defer src="/assets/arena/game-mode.js"></script></head>');
   }
   if(/^(index|future|hoc-tieng-han|hoc-theo-bai|trung-tam-hoc-vien|cong-dong|bang-diem-tuan-v12|tuyen-sinh|tra-cuu-truong-dai-hoc|kiem-tra-online|kiem-tra-topik|tai-ung-dung)\.html$/.test(item.rel))next=next.replace('</body>','<script defer src="/assets/community/nav.js?v=110"></script></body>');
   if(['index.html','future.html'].includes(item.rel))next=next.replaceAll('<a href="ban-do-dai-hoc-han-quoc.html">Bản đồ đại học</a>','<a href="tra-cuu-truong-dai-hoc.html">Tra cứu trường</a><a href="ban-do-dai-hoc-han-quoc.html">Bản đồ đại học</a>');
   if(item.rel==='admin.html')next=next.replace('<div class="topbar-right">','<div class="topbar-right"><button id="manageSchools" type="button">Quản lý trường</button>').replace('</body>','<script defer src="assets/uni/manage.js"></script></body>');
  }
  next=enhanceSeoHead(next,item.rel);
  next=protectSearchIndex(next,item.rel);
  next=addBrandStructuredData(next,item.rel);
  next=addEditorialStructuredData(next,item.rel);
  if(item.ext==='.html'){
   next=next.replace(/(src="(?:mrlee-topik-(?:v7|v10|v11|audio-guard|v11-audio|v8-audio-manifest)|mrlee-listening-plus|assets\/mrlee-live\/live|\/assets\/community\/client)\.js)(?:\?[^"]*)?"/g,'$1?v=110"');
   if(next.includes('assets/mrlee-live/live.js'))next=next.replace('</head>','<meta name="mr-release-index" content="/mr-release.json"></head>');
   next=normalizePublicSeoUrls(next).replace(/assets\/mrlee-ui2027\/v3-unified\.css\?v=[\w.-]+/g, unifiedPath+'?v='+styleVersion);
  }
  // Existing GitHub Pages root is unchanged; only Cloudflare output differs.
  await writeFile(target,next,'utf8');
 }
});
await Promise.all(workers);
const uni=await buildSchools(root,out,origin);

// Only these static assets use a longer browser lifetime. Hash the emitted
// bytes, including CSS imports resolved by the builder. Never cache user data.
const publicUI=['assets/compact/menu.css','assets/compact/menu.js','assets/compact/studio.css',
 'assets/community/nav.js','assets/v30/polish.js',unifiedPath];
const versions=new Map();
for(const name of publicUI){
 const hash=createHash('sha256').update(await readFile(join(out,name))).digest('hex').slice(0,16);
 versions.set(name,hash);
}
for(const {rel,ext} of input){
 if(ext!=='.html'||rel.includes('/')||/^(admin|auth-|quan-tri|dang-nhap|reset-|google|404)/.test(rel))continue;
 const path=join(out,rel);
 const page=await readFile(path,'utf8');
 const revised=page.replace(/\b(src|href)="(\/?)(assets\/[\w./-]+)(?:\?v=[\w.-]+)?"/g,
   (all,attr,slash,name)=>versions.has(name)?attr+'="'+slash+name+'?v='+versions.get(name)+'"':all);
 if(page!==revised)await writeFile(path,revised);
}

// Revalidate one public index instead of fetching the homepage and full school
// catalogue on every visit. Only store content fingerprints, never user data.
const monitored=input.map(x=>x.rel).filter(name=>/^[a-z0-9-]+\.html$/.test(name) &&
 !/^(admin|auth-|quan-tri|dang-nhap|reset-|google|404)/.test(name)).sort();
monitored.push('university-map/universities.json');
const signatures={};
for(const name of monitored){
 const content=await readFile(join(out,name));
 signatures[name]=createHash('sha256').update(content).digest('hex').slice(0,32);
}
const releaseIndex=JSON.stringify(signatures);
await writeFile(join(out,'mr-release.json'),releaseIndex);
await (await import('./release-index.mjs')).buildUpdates(out);

// The rewrite handles long-standing absolute links to the original project path.
await writeFile(join(out,'_redirects'),
  '# Old GitHub-project prefix accidentally used on Cloudflare\n'+
  '/tienghanmrlee.github.io/* /:splat 301\n'+
  '# Identical logo alias (verified before building)\n'+
  '/images/logo.png /assets/branding/logo-mrlee.png 302\n','utf8');
// Keep HTML, API responses and sensitive routes out of the versioned UI cache.
await writeFile(join(out,'_headers'),
  '/admin*\n  Cache-Control: private, no-store\n  X-Frame-Options: DENY\n  Referrer-Policy: no-referrer\n  Content-Security-Policy: frame-ancestors \'none\'\n'+
  '# Only cache public media in the visitor browser for one hour\n'+
  '/images/*\n  Cache-Control: public, max-age=3600, must-revalidate\n'+
  '/MRLEE_AUDIO/*\n  Cache-Control: public, max-age=3600, must-revalidate\n'+
  '/MRLEE_PRO_AUDIO/*\n  Cache-Control: public, max-age=3600, must-revalidate\n'+
  '/assets/topik-v10/audio/*\n  Cache-Control: public, max-age=3600, must-revalidate\n'+
  '/assets/branding/logo-mrlee.png\n  Cache-Control: public, max-age=3600, must-revalidate\n'+
  ['assets/branding/logo-mrlee-288.png','assets/compact/studio.webp',...publicUI]
    .map(name=>'/'+name+'\n  Cache-Control: public, max-age=3600, must-revalidate\n').join(''),'utf8');
// Generate the same public URL list used for Cloudflare-only SEO metadata.
const available=new Set(input.map(x=>x.rel));
const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n'+
 '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
 sitemapPages.filter(p=>!p||available.has(p)).map(p=>`  <url><loc>${origin}/${publicPath(p)}</loc></url>`).join('\n')+
 '\n</urlset>\n';
await writeFile(join(out,'sitemap.xml'),sitemap,'utf8');
await writeFile(join(out,'robots.txt'),
 'User-agent: *\nAllow: /\n'+
 `Sitemap: ${origin}/sitemap.xml\nSitemap: ${origin}/sitemap-universities.xml\n`,'utf8');
const count=input.length+6+uni.files; // _redirects, _headers, sitemap.xml, robots.txt, mr-release.json
if(count>maxFiles)throw new Error('Output exceeds Cloudflare free safety threshold');
const bytes=Buffer.byteLength(releaseIndex)+uni.bytes+input.reduce((n,f)=>n+f.size,0);
const mp3=input.filter(f=>f.ext==='.mp3').length;
const summary={
 files:count,mp3,miB:+(bytes/1048576).toFixed(2),
 headroom:20000-count,origin,
 publicRoot:'dist',
 skippedOriginalImages:skippedSourceImages.length,
 savedOriginalImageMiB:+(skippedSourceImages.reduce((sum,x)=>sum+x.size,0)/1048576).toFixed(2),
 savedDuplicateLogoMiB:+(skippedRedirectLogoBytes/1048576).toFixed(2),
 cachePolicy:'One hour for static media and selected versioned UI',
 excluded:'archive, docs, tools, GitHub Actions, backend source, ZIP/SQL/secrets and unreferenced previews'
};
console.log('CLOUDFLARE PAGES STATIC BUILD OK '+JSON.stringify(summary));
