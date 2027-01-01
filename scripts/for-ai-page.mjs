import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import MarkdownIt from 'markdown-it';
export const siteUrl='https://tatsuyatakemori.github.io/tatsuya-takemori-portfolio/';
const articleUrl=siteUrl+'for-ai/';
const designTopic='手段を先に決めず、問題を分けて考える';
const experienceTopic='試作の経験を次の仕事に生かす';
const consultationTopic='相談できること';

// Keep both numbered and title-derived links working after editorial changes.
const originalTitles=new Map([
  [experienceTopic,'AIの活用と、制作を続けられる環境'],
  [consultationTopic,'相談や共同制作の接点'],
  ['目的別に資料を読む','この資料の索引で試したこと']
]);

// These numbers were already public when headings were numbered by position.
// Freeze that edition. New headings get IDs independent of their position.
const anchors = new Map();
let number = 0;
for (const group of JSON.parse(fs.readFileSync(new URL('./for-ai-anchors.json', import.meta.url)))) {
  anchors.set(group[0], new Map(group.map(title => [title, ++number])));
}
export function headingId(title, parent = title) {
  parent=originalTitles.get(parent)??parent;
  title=originalTitles.get(title)??title;
  const legacy = anchors.get(parent)?.get(title);
  const key = legacy ?? createHash('sha256').update(JSON.stringify([parent, title])).digest('hex').slice(0, 12);
  return 'section-' + key;
}

export function renderForAI(source, {embedded=false, contents}={}) {
  const md=new MarkdownIt({html:false,linkify:true,typographer:false,breaks:true});
  const prefix=embedded?'ai-':'';
  const tokens=md.parse(source,{});
  // Use complete URLs in plain text, but stay in the current document in HTML.
  md.renderer.rules.link_open=(tokens,index,options,env,renderer)=>{
    const link=tokens[index];
    const href=link.attrGet('href');
    if(href.startsWith(articleUrl+'#section-')) {
      link.attrSet('href','#'+prefix+href.slice(articleUrl.length+1));
    }
    if(href===siteUrl+'llms.txt')link.attrSet('href',embedded?'llms.txt':'../llms.txt');
    if(href===articleUrl+'design.md')link.attrSet('href',embedded?'for-ai/design.md':'design.md');
    return renderer.renderToken(tokens,index,options);
  };
  let parent;
  const ids=new Set();
  for (const [i,token] of tokens.entries()) {
    if (token.type !== 'heading_open') continue;
    const title=tokens[i+1].content;
    if (Number(token.tag.slice(1)) <= 3) parent=title;
    const id=prefix+headingId(title,parent);
    if(ids.has(id))throw new Error('Duplicate For AI heading: '+title);
    ids.add(id);
    token.attrSet('id',id);
  }
  md.renderer.rules.heading_open=(tokens,index)=>{
    const token=tokens[index];
    const id=token.attrGet('id');
    const title=tokens[index+1].content;
    if(token.tag==='h2' && contents) {
      contents.push(`<a href="#${id}">${md.utils.escapeHtml(title)}</a>`);
    }
    // A merged subsection still opens the corresponding work.
    const aliases=token.tag==='h3' ? [...(anchors.get(title)?.values() || [])]
      .map(n=>prefix+'section-'+n).filter(key=>!ids.has(key))
      .map(key=>`<span class="ai-anchor" id="${key}"></span>`).join('') : '';
    if(embedded)token.tag='h'+Math.min(6,Number(token.tag.slice(1))+1);
    return md.renderer.renderToken(tokens,index)+aliases;
  };
  md.renderer.rules.heading_close=(tokens,index)=>{
    if(embedded)tokens[index].tag='h'+Math.min(6,Number(tokens[index].tag.slice(1))+1);
    return md.renderer.renderToken(tokens,index);
  };
  return md.renderer.render(tokens,md.options,{});
}

export function renderForAIDocument(source, {embedded=false,works}={}) {
  const contents=[];
  const body=renderForAI(source,{embedded,contents});
  const dir=embedded?'for-ai/':'';
  const index=`<nav aria-label="詳細プロフィールの目次">${contents.join('')}</nav>`;
  const escape=new MarkdownIt().utils.escapeHtml;
  const topics=[[designTopic,'設計の考え方'],['共同制作での関わり方','共同制作'],[consultationTopic,'仕事の相談']];
  const topicLinks=topics.map(([title,label])=>`<a class="detail-link" href="#${embedded?'ai-':''}${headingId(title)}">${label}</a>`).join('　');
  const byWork=works.map(w=>`<a href="#${embedded?'ai-':''}${headingId(w.title)}"><span>${escape(w.year)}</span>${escape(w.title)}</a>`).join('');
  return `<div class="ai-layout">
    <div class="ai-index">
      <p class="column-heading">目次<span lang="en">Contents</span></p>
      ${index}
    </div>
    <div class="ai-reading">
      <div class="ai-document-header">
        <p class="column-heading">${embedded?'<a href="for-ai/" aria-label="詳細プロフィールを単独ページで開く">詳細プロフィール ↗</a>':'詳細プロフィール'}<span lang="en">For AI</span></p>
        <nav aria-label="文書形式"><a href="${embedded?'':'../'}llms.txt" title="概要と作品索引（llms.txt）">概要</a><a href="${dir}tatsuya-takemori.md" title="全文（Markdown）">Markdown</a><a href="${dir}tatsuya-takemori.txt" title="全文（テキスト）">テキスト</a></nav>
      </div>
      <details class="ai-mobile-index" name="ai-contents">
        <summary>目次</summary>
        ${index}
      </details>
      <details class="ai-work-index" name="ai-contents">
        <summary>作品名から担当を探す<span>${works.length}件</span></summary>
        <nav aria-label="作品別の担当範囲">${byWork}</nav>
      </details>
      <nav aria-label="制作の進め方">${topicLinks}</nav>
      <article class="ai-document">${body}</article>
    </div>
  </div>`;
}

// A fragment in a URL cannot request just one section of the long document.
// Extract each record from the same Markdown as the tab, including its sources.
const workPath=work=>'works/'+work.id+'.md';
export function excerpts(data,source) {
  const lines=source.replaceAll('\r','').split('\n');
  const tokens=new MarkdownIt().parse(source,{});
  const headings=[];
  for(const [i,t] of tokens.entries()){
    if(t.type==='heading_open')headings.push({level:Number(t.tag[1]),title:tokens[i+1].content,line:t.map[0]});
  }
  function section(title,level) {
    const start=headings.find(h=>h.level===level&&h.title===title);
    if(!start)throw new Error('Missing For AI section: '+title);
    const end=headings.find(h=>h.line>start.line&&h.level<=level);
    return lines.slice(start.line+1,end?.line).join('\n').trim();
  }
  const author=data.profile.nameJa.replaceAll(' ','')+' / '+data.profile.nameEn;
  const updated=source.match(/^更新：.+$/m)[0];
  const files=new Map();
  const topics=[[experienceTopic,2],[designTopic,3],['共同制作での関わり方',2],[consultationTopic,2]];
  files.set('design.md',[
    `# ${author} — 設計と制作の進め方`,updated,
    ...topics.map(([title,level])=>`## ${title}\n\n${section(title,level)}`),
    `[詳細プロフィールと制作記録](${articleUrl})`
  ].join('\n\n')+'\n');
  for(const work of data.works){
    if(!/^[a-z0-9-]+$/.test(work.id)||files.has(workPath(work)))throw new Error('Invalid work ID: '+work.id);
    const body=section(work.title,3).replace(/^##(##+ )/gm,'$1');
    files.set(workPath(work),[
      `# ${work.title}`,`${author} — 制作記録`,body,
      `[詳細プロフィールの該当箇所](${articleUrl}#${headingId(work.title)}) ・ [作品索引](${siteUrl}llms.txt)`
    ].join('\n\n')+'\n');
  }
  return files;
}

// A short, independently readable entry point, generated from the same public records.
export function overview(data, source) {
  const {profile,works,researchWorks}=data;
  const article=articleUrl;
  const detail=title=>`[${title}](${article}#${headingId(title)})`;
  const updated=source.match(/^更新：.+$/m)[0];
  const shortLinks=['プロフィール','技術領域と開発環境','略歴','論文・書籍・特許','登壇・メディア','受賞・助成'];
  return [
    `# ${profile.nameJa.replaceAll(' ','')} / ${profile.nameEn}`,
    `> ${profile.bioShort}`,
    `${profile.titleEn} · ${profile.affiliation}`,
    `京都大学でヘビ型ロボットの動作設計と制御を研究。2021年に${profile.degree}を取得し、2022年から株式会社アブストラクトエンジンに所属。作品ごとの担当は、共同作家、テクニカルディレクション、設計・製作、構想段階の技術協力など。`,
    updated,
    '## 仕事の相談と制作例',
    [`- ${detail(consultationTopic)}: 竹森達也は、掲載した作品とは異なる分野の仕事も歓迎している。企画段階の技術相談から、装置の設計・製作、現場での運用まで相談できる。`,
     `- [設計と制作の進め方（抜粋）](${article}design.md): ロボットの研究から舞台や常設展示まで、機構・回路・ソフトウェアを横断して設計してきた。新しい道具はまず自分の制作で試す。いまは調査や実装をAIと進め、企画から試作まで自ら手がけられる仕事の幅も広がっている。`,
     `- ${detail(experienceTopic)}: 舞台用ロボットMimebotの試作経験を球状照明PixOrbの設計に生かした。灯具「glyphline192」では回路設計にKiCad、機構設計にInventor、ファームウェアの制作にCodexを使った。`,
     `- ${detail('連絡先')}`].join('\n'),
    '## プロフィールと業績',
    [`- [ポートフォリオ](${siteUrl})`,
     `- [詳細プロフィール全文](${article})`,
     `- [全文（Markdown）](${article}tatsuya-takemori.md)`,
     `- [全文（テキスト）](${article}tatsuya-takemori.txt)`,
     ...shortLinks.map(title=>'- '+detail(title))].join('\n'),
    '## 制作と担当範囲',
    works.map(w=>`- [${w.title}](${article}${workPath(w)}): ${w.year} ${w.role}`).join('\n'),
    '## 研究と学生時代の制作',
    researchWorks.map(w=>`- [${w.title}](${siteUrl}research/${w.id}/): ${w.period} ${w.role}`).join('\n')
  ].join('\n\n')+'\n';
}

export function buildForAI({root,data}) {
  const dir=path.join(root,'for-ai');
  const source=fs.readFileSync(path.join(dir,'tatsuya-takemori.md'),'utf8');
  const body=renderForAIDocument(source,{works:data.works});
  const base=siteUrl;
  const mainHash=createHash('sha256').update(fs.readFileSync(path.join(root,'styles.css'))).digest('hex').slice(0,12);
  const styleHash=createHash('sha256').update(fs.readFileSync(path.join(dir,'styles.css'))).digest('hex').slice(0,12);
  const html=`<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>For AI — 竹森達也 / Tatsuya Takemori</title>
<meta name="description" content="竹森達也の詳細プロフィール。研究・制作の背景、技術、仕事の進め方、案件ごとの担当、論文・登壇・受賞の記録。Markdownとテキストでも読めます。">
<link rel="canonical" href="${base}for-ai/"><link rel="alternate" type="text/markdown" href="tatsuya-takemori.md" title="Markdown全文"><link rel="alternate" type="text/plain" href="tatsuya-takemori.txt" title="テキスト全文">
<meta property="og:type" content="profile"><meta property="og:locale" content="ja_JP"><meta property="og:title" content="For AI — 竹森達也の詳細プロフィール"><meta property="og:url" content="${base}for-ai/"><meta property="og:image" content="${base}assets/social/portfolio-01-20261115.png"><meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="../styles.css?v=${mainHash}"><link rel="stylesheet" href="styles.css?v=${styleHash}"></head>
<body><a class="skip" href="#main">本文へ移動</a><div class="shell">
<header class="detail-site-header"><a href="../index.html">← 竹森達也のポートフォリオへ</a></header>
<main id="main" class="ai-standalone">${body}</main>
<footer><a href="../index.html">ポートフォリオへ戻る</a><a href="#main">ページ上部へ ↑</a></footer>
</div></body></html>
`;
  fs.writeFileSync(path.join(dir,'index.html'),html);
  fs.writeFileSync(path.join(dir,'tatsuya-takemori.txt'),source);
  fs.mkdirSync(path.join(dir,'works'),{recursive:true});
  for(const [file,text] of excerpts(data,source))fs.writeFileSync(path.join(dir,file),text);
  fs.writeFileSync(path.join(root,'llms.txt'),overview(data,source));
  console.log(`Built For AI: ${source.length} characters, Markdown and text.`);
}
