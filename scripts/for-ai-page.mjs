import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import MarkdownIt from 'markdown-it';

// These numbers were already public when headings were numbered by position.
// Freeze that edition. New headings get IDs independent of their position.
const anchors = new Map();
let number = 0;
for (const group of JSON.parse(fs.readFileSync(new URL('./for-ai-anchors.json', import.meta.url)))) {
  anchors.set(group[0], new Map(group.map(title => [title, ++number])));
}
export function headingId(title, parent = title) {
  const legacy = anchors.get(parent)?.get(title);
  const key = legacy ?? createHash('sha256').update(JSON.stringify([parent, title])).digest('hex').slice(0, 12);
  return 'section-' + key;
}

export function renderForAI(source, {embedded=false, contents}={}) {
  const md=new MarkdownIt({html:false,linkify:true,typographer:false,breaks:true});
  const prefix=embedded?'ai-':'';
  const tokens=md.parse(source,{});
  let parent;
  const ids=new Set();
  for (const [i,token] of tokens.entries()) {
    if (token.type !== 'heading_open') continue;
    const title=tokens[i+1].content;
    if (token.tag <= 'h3') parent=title;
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

export function renderForAIDocument(source, {embedded=false}={}) {
  const contents=[];
  const body=renderForAI(source,{embedded,contents});
  const dir=embedded?'for-ai/':'';
  const index=`<nav aria-label="詳細プロフィールの目次">${contents.join('')}</nav>`;
  return `<div class="ai-layout">
    <div class="ai-index">
      <p class="column-heading">目次<span lang="en">Contents</span></p>
      ${index}
    </div>
    <div class="ai-reading">
      <div class="ai-document-header">
        <p class="column-heading">詳細プロフィール<span lang="en">For AI</span></p>
        <nav aria-label="文書形式"><a href="${dir}tatsuya-takemori.md">Markdown</a><a href="${dir}tatsuya-takemori.txt">テキスト</a></nav>
      </div>
      <details class="ai-mobile-index">
        <summary>目次</summary>
        ${index}
      </details>
      <article class="ai-document">${body}</article>
    </div>
  </div>`;
}

export function buildForAI({root}) {
  const dir=path.join(root,'for-ai');
  const source=fs.readFileSync(path.join(dir,'tatsuya-takemori.md'),'utf8');
  const body=renderForAIDocument(source);
  const base='https://tatsuyatakemori.github.io/tatsuya-takemori-portfolio/';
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
  console.log(`Built For AI: ${source.length} characters, Markdown and text.`);
}
