import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const source=read('for-ai/tatsuya-takemori.md'), html=read('for-ai/index.html');
assert.equal(read('for-ai/tatsuya-takemori.txt'),source);
const home=read('index.html');
assert(home.includes('href="#for-ai" data-section="for-ai"'));
assert(home.includes('<section id="for-ai"'));
assert(home.includes('href="for-ai/tatsuya-takemori.md"'));
const {renderForAI,headingId,siteUrl,overview}=await import('./for-ai-page.mjs');
assert(home.includes('<article class="ai-document">'+renderForAI(source,{embedded:true})+'</article>'));
assert(html.includes('<article class="ai-document">'+renderForAI(source)+'</article>'));
assert.equal((home.match(/<h1\b/g)||[]).length,1);
for(const text of ['本人確認用','編集メモ','未公開','.preview/','enterprise.slack.com','mail.google.com','C:/Users','C:\\Users','noindex','関わった作品の完成形を、そのまま','AIを使う以前にも、制作に関する情報を','これらは、組織全体の効率向上や']){
 assert(!source.includes(text)&&!html.includes(text),`Private or removed material: ${text}`);
}
assert(source.includes('主に構想段階のサポートのみ'));
assert(source.includes('16×3×4＝192桁')&&source.includes('2110627836365271482'));
assert(!html.includes('<script'));
assert.equal((html.match(/<h1\b/g)||[]).length,1);
assert(html.includes('<table>')&&html.includes('<p>'));
assert(!html.includes('\uFFFD'));
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(ids.length,new Set(ids).size);
for(const [page,prefix] of [[html,''],[home,'ai-']]){
 const topics=page.match(/<nav aria-label="制作の進め方">(.+?)<\/nav>/)[1];
 for(const n of [13,20,21])assert(topics.includes(`href="#${prefix}section-${n}"`));
 for(const [n,label] of [[21,'開発にAIを取り入れる理由'],[27,'灯具の設計と試作の記録'],[21,'作品内のAIと制作に使ったAI']]){
   assert(page.includes(`href="#${prefix}section-${n}">${label}</a>`));
 }
}
// The first published document used these IDs in both standalone and tab URLs.
for(let n=1;n<=189;n++){
 assert(ids.includes('section-'+n) && home.includes(`id="ai-section-${n}"`),`Missing legacy heading ${n}`);
}
const context={window:{}};
vm.runInNewContext(read('data.js'),context);
const d=context.window.PORTFOLIO_DATA;
const short=read('llms.txt');
assert.equal(short,overview(d,source));
assert(short.length < source.length / 5);
assert(home.includes('href="llms.txt"') && html.includes('href="../llms.txt"'));
const profile=JSON.parse(home.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);
assert.equal(profile.mainEntity.name,d.profile.nameJa.replaceAll(' ',''));
assert.equal(profile.mainEntity.worksFor.name,d.profile.affiliation);
for (const [,url] of short.matchAll(/\]\((https:[^)]+)\)/g)) {
  assert(url.startsWith(siteUrl),url);
  const [file,id]=url.slice(siteUrl.length).split('#');
  const text=read(!file || file.endsWith('/') ? file+'index.html' : file);
  if(id)assert(text.includes(`id="${id}"`),url);
}
for(const work of d.works) {
  const id=headingId(work.title);
  assert(short.includes(`[${work.title}](${siteUrl}for-ai/#${id}) — ${work.role}`));
  assert(home.includes(`class="work-record" href="#ai-${id}"`));
  assert(html.includes(`<a href="#${id}"><span>${work.year}</span>`));
}
const lines=source.replaceAll('\r','').split(/^## /m);
function checkSection(title,entries,fields){
 const section=lines.find(part=>part.startsWith(title+'\n'));
 assert(section,`Missing For AI section: ${title}`);
 const blocks=section.split(/^### /m).slice(1);
 assert.deepEqual(blocks.map(b=>b.split('\n')[0]),Array.from(entries,e=>e.title),`For AI list differs: ${title}`);
 for(const [i,entry] of entries.entries()){
   const block=blocks[i];
   assert(ids.includes(headingId(entry.title)),`No anchor for ${entry.title}`);
   for(const field of fields){
     if(entry[field])assert(block.includes(entry[field]),`For AI: ${entry.title} differs in ${field}`);
   }
   if(entry.link)assert(block.includes('担当：'+entry.role+'\n')&&block.includes('時期：'+entry.year+'\n'));
   for(const link of entry.relatedLinks||[])assert(block.includes(link.url),`For AI: missing ${link.url}`);
 }
}
checkSection('制作の記録と担当範囲',d.works,['year','role','link','exhibitionUrl','videoUrl']);
checkSection('研究と学生時代の制作',d.researchWorks,['period']);
const papers=[...d.publications,...d.reviewArticles,...d.books,...d.internationalConferences,...d.theses,...d.patents];
checkSection('論文・書籍・特許',papers,['authors','year','venue','vol','url','number','inventors','applicant','status']);
checkSection('登壇・メディア',[...d.talks,...d.mediaAppearances],['date','role','event','url']);
for(const item of [...d.grants,...d.awards])assert(source.includes(item.title),`Missing For AI award or grant: ${item.title}`);
assert(!source.includes('gliphline192'));
console.log(`PASS: For AI matches ${d.works.length} works, ${papers.length} publications and patents, research, appearances, awards and grants.`);
for(const [,ref] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
 if(ref.startsWith('https://'))continue;
 const [p,anchor]=ref.split('#');
 const target=path.resolve(root,'for-ai',p.split('?')[0]||'index.html');
 assert(!path.relative(root,target).startsWith('..'));
 assert(fs.existsSync(target),`Missing local link: ${ref}`);
 if(anchor)assert(fs.readFileSync(target,'utf8').includes(`id="${anchor}"`));
}
const releaseFiles=fs.readdirSync(path.join(root,'for-ai')).sort();
assert.deepEqual(releaseFiles,['index.html','styles.css','tatsuya-takemori.md','tatsuya-takemori.txt']);
console.log('PASS: For AI navigation, rendered content, Markdown/text parity, links, disclosure boundaries and release file allowlist.');
