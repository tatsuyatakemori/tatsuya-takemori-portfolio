import { buildForAI, renderForAIDocument, headingId, siteUrl } from './for-ai-page.mjs';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { researchReferences } from '../research-references.mjs';
import { researchDetails } from '../research-details.mjs';
import { buildResearchPages, researchPath } from './research-pages.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const versionedAsset = name => `${name}?v=${createHash('sha256').update(fs.readFileSync(path.join(root, name))).digest('hex').slice(0, 12)}`;
const context = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'data.js'), 'utf8'), context);
const d = context.window.PORTFOLIO_DATA;
const aiBody=renderForAIDocument(fs.readFileSync(path.join(root,'for-ai/tatsuya-takemori.md'),'utf8'),{embedded:true,works:d.works});
const profileSchema={
  '@context':'https://schema.org', '@type':'ProfilePage', url:siteUrl, inLanguage:'ja',
  mainEntity:{
    '@type':'Person', name:d.profile.nameJa.replaceAll(' ',''), alternateName:d.profile.nameEn,
    url:siteUrl, description:d.profile.bioShort, jobTitle:d.profile.title.split(' / '),
    worksFor:{'@type':'Organization',name:d.profile.affiliation,url:d.profile.affiliationUrl},
    alumniOf:{'@type':'CollegeOrUniversity',name:'京都大学'},
    sameAs:d.profile.links.filter(l=>l.primary).map(l=>l.url),
    subjectOf:{'@type':'ProfilePage',url:siteUrl+'for-ai/'}
  }
};
const shareImage = d.profile.shareImage;
if (!fs.existsSync(path.join(root, shareImage.path))) throw new Error('Missing social image');
const shareImageUrl = 'https://tatsuyatakemori.github.io/tatsuya-takemori-portfolio/' + shareImage.path;
const images = JSON.parse(fs.readFileSync(path.join(root, 'assets/images.json'), 'utf8'));
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link = (url, label, cls = '') => `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}<span aria-hidden="true"> ↗</span></a>`;
const tags = list => `<ul class="tags">${list.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
const photo = (key, alt, eager = false) => {
  const im = images[key];
  if (!im || !fs.existsSync(path.join(root, im.path))) throw new Error(`Missing image: ${key}`);
  return `<img${im.height > im.width ? ' class="portrait"' : ''} src="${im.path}" alt="${esc(alt)}" width="${im.width}" height="${im.height}" loading="${eager ? 'eager' : 'lazy'}" decoding="async"${eager ? ' fetchpriority="high"' : ''}>`;
};
const social = d.profile.links.filter(l => l.primary).map(l => `<a class="social-button" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer"><span>${esc(l.label)} <span aria-hidden="true">↗</span></span><small>${esc(l.handle)}</small></a>`).join('');
const socialSecondary = d.profile.links.filter(l => !l.primary).map(l => link(l.url, l.label)).join('');
const columnHeading = (title, english, count) => `<h3 class="column-heading">${esc(title)}${english ? `<span lang="en">${esc(english)}</span>` : ''}${count != null ? `<span class="count">${count}件</span>` : ''}</h3>`;
const profileHistory = `<section class="profile-history" aria-labelledby="profile-history-heading">
  <h3 class="column-heading" id="profile-history-heading">略歴<span lang="en">History</span></h3>
  <ol>${d.profile.history.map(item=>`<li><span class="history-period">${esc(item.period)}</span><span>${esc(item.text)}</span></li>`).join('')}</ol>
  <dl>
    <dt>所属</dt><dd>${link(d.profile.affiliationUrl,d.profile.affiliation)}</dd>
    <dt>学位</dt><dd>${esc(d.profile.degree)}（京都大学）</dd>
    <dt>生年</dt><dd>${esc(d.profile.born)}</dd>
  </dl>
</section>`;
const nav = [['works','Works','制作・研究'],['about','About','プロフィール'],['talks','Talks & Media','登壇・メディア'],['awards','Awards','受賞歴'],['contact','Contact','お問い合わせ'],['for-ai','For AI','AI向け資料']];
const navLabel = (_id, label) => esc(label);
const sectionHead = (title, ja) => `<header class="section-head"><h2><span class="heading-ja">${esc(ja)}</span><span class="heading-en" lang="en">${esc(title)}</span></h2></header>`;
const imageCaption = w => {
  const im = images[w.id];
  const credit = w.imageCredit ? (w.imageCreditUrl ? link(w.imageCreditUrl, w.imageCredit, 'photo-credit') : `<span class="photo-credit">${esc(w.imageCredit)}</span>`) : '';
  let source = '';
  if (!w.ownPhoto && im?.source.startsWith('https://') && im.page?.startsWith('https://')) {
    const host = new URL(im.page).hostname.replace(/^www\./, '');
    const names = {'abstractengine.com':'Abstract Engine', 'rhizomatiks.com':'Rhizomatiks', 'obake2ai.info':'Yuma Kishi', 'townscape.kotobuki.co.jp':'コトブキ', 'kochipark.jp':'高知城', 'casabrutus.com':'Casa BRUTUS', 'keidai.art':'境内美術館'};
    const label = new URL(im.source).hostname === 'i.ytimg.com' ? '動画サムネイル：YouTube' : `画像出典：${names[host] || host}`;
    source = link(im.page, label, 'image-source');
  }
  return credit || source ? `<figcaption class="image-caption">${credit}${source}</figcaption>` : '';
};
const workYears = w => w.year.match(/\d{4}/g);
const years = [...new Set(d.works.flatMap(workYears))].sort().reverse();
const works = d.works.map((w, i) => `<article class="work" id="work-${w.id}" data-year="${workYears(w).join(' ')}" data-search="${esc([w.title,w.role,w.desc,w.year,...w.tags,...(w.keywords || [])].join(' ').toLowerCase())}">
  <figure><a class="work-image" href="${esc(w.link)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(w.title)}：作品紹介を開く">${photo(w.id, w.title, i === 0)}</a>${imageCaption(w)}</figure>
  <div class="work-meta">${esc(w.year)}</div>
  <h3>${link(w.link,w.title)}</h3><p class="role"><span>担当</span>${esc(w.role)}</p><p class="description">${esc(w.desc)}</p>
  ${tags(w.tags)}<p class="source"><a class="work-record" href="#ai-${headingId(w.title)}">制作記録へ →</a>${link(w.link, '作品紹介・クレジット')}${w.videoUrl ? link(w.videoUrl, '作品映像') : ''}${w.exhibitionUrl ? link(w.exhibitionUrl,'会場・会期') : ''}</p>
</article>`).join('\n');
const research = d.researchWorks.map(w => `<article class="research-work" id="research-${esc(w.id)}"><div class="research-heading"><p class="eyebrow">${esc(w.period)}</p><h3><a href="${researchPath(w.id)}">${esc(w.title)}</a></h3><p class="role">${esc(w.role)}</p>${tags(w.tags)}</div><div><p class="description">${esc(researchDetails[w.id].summary)}</p><a class="detail-link" href="${researchPath(w.id)}" aria-label="${esc(w.title)}の解説・動画・関連資料を見る">解説・動画・関連資料を見る <span aria-hidden="true">→</span></a><div class="media-grid">${w.media.filter(m=>m.kind==='youtube').slice(0,1).map(m=>`<a class="video" href="https://www.youtube.com/watch?v=${m.id}" target="_blank" rel="noopener noreferrer"><div class="video-image">${photo(m.id,m.title)}<span class="play" aria-hidden="true">▶</span></div><span>${esc(m.title)} ↗</span></a>`).join('')}</div></div></article>`).join('');
const relatedResearch = p => d.researchWorks.filter(w => researchReferences[w.id].papers.some(r => r.url === p.url)).map(w => `<a href="${researchPath(w.id)}">${esc(w.title)}の解説 →</a>`).join('');
const publication = p => `<article class="publication"><span class="year">${esc(p.year)}</span><div><h4>${p.url ? link(p.url,p.title) : esc(p.title)}</h4><p>${esc(p.authors)}</p>${p.venue ? `<p class="venue">${esc(p.venue)}${p.vol ? `, ${esc(p.vol)}` : ''}</p>` : ''}${p.note ? `<p>${esc(p.note)}</p>` : ''}${relatedResearch(p) ? `<p class="record-links">${relatedResearch(p)}</p>` : ''}${p.relatedLinks?.length ? `<p class="record-links">${p.relatedLinks.map(l=>link(l.url,l.label)).join('')}</p>` : ''}</div></article>`;
const appearance = a => `<article class="appearance">
  <details>
    <summary>
      <span class="appearance-date"><time datetime="${esc(a.date)}">${esc(a.dateDisplay || a.date.replaceAll('-','.'))}</time>${a.dateLabel ? `<span>${esc(a.dateLabel)}</span>` : ''}</span>
      <span class="appearance-role">${esc(a.role)}</span>
      <span class="appearance-title">${esc(a.title)}</span>
      <span class="appearance-event">${esc(a.event)}${a.venue ? ` / ${esc(a.venue)}` : ''}</span>
    </summary>
    <div class="appearance-detail">
      <p class="description">${esc(a.description)}</p>
${a.url ? `      <p class="source">${link(a.url,a.linkLabel)}</p>` : ''}
    </div>
  </details>
</article>`;
const sub = (en, ja, count='') => `<h3 class="subheading"><span class="subheading-ja">${esc(ja || en)}</span>${count ? `<span class="subheading-count">${esc(count)}</span>` : ''}${ja ? `<span class="subheading-en" lang="en">${esc(en)}</span>` : ''}</h3>`;
const tv = d.mediaAppearances.filter(a => a.category === 'tv');
const radio = d.mediaAppearances.filter(a => a.category === 'radio');
if (tv.length + radio.length !== d.mediaAppearances.length) throw new Error('Uncategorized media appearance');
const appearanceGroup = (title,english,entries) => `<div class="appearance-group">
  ${columnHeading(title,english,entries.length)}
  ${[...entries].sort((a,b)=>b.date.localeCompare(a.date)).map(appearance).join('')}
</div>`;
const awards = ['学会賞','学内表彰','国際大会','日本大会'].map(category => {
  const entries = d.awards.filter(a=>a.category===category);
  return `<div class="award-group">
    ${columnHeading(category,'',entries.length)}
    ${entries.map(a=>`<article class="publication"><span class="year">${esc(a.year)}</span><div><h4>${esc(a.title)}</h4>${a.venue ? `<p>${esc(a.venue)}</p>` : ''}${a.co ? `<p>${esc(a.co)}</p>` : ''}</div></article>`).join('')}
  </div>`;
}).join('');
const html = `<!doctype html>
<html lang="ja" class="portfolio"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>竹森達也 / Tatsuya Takemori — Portfolio</title><meta name="description" content="${esc(d.profile.bioShort)}">
<link rel="canonical" href="${siteUrl}">
<link rel="alternate" type="text/markdown" href="for-ai/tatsuya-takemori.md" title="詳細プロフィール全文">
<link rel="alternate" type="text/plain" href="llms.txt" title="概要と作品索引">
<script type="application/ld+json">${JSON.stringify(profileSchema).replaceAll('<','\\u003c')}</script>
<meta property="og:type" content="website"><meta property="og:locale" content="ja_JP"><meta property="og:title" content="竹森達也 / Tatsuya Takemori — Portfolio"><meta property="og:description" content="${esc(d.profile.bioShort)}"><meta property="og:url" content="https://tatsuyatakemori.github.io/tatsuya-takemori-portfolio/"><meta property="og:image" content="${esc(shareImageUrl)}"><meta property="og:image:type" content="${esc(shareImage.type)}"><meta property="og:image:width" content="${shareImage.width}"><meta property="og:image:height" content="${shareImage.height}"><meta property="og:image:alt" content="${esc(shareImage.alt)}"><meta name="twitter:image" content="${esc(shareImageUrl)}"><meta name="twitter:image:alt" content="${esc(shareImage.alt)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:creator" content="@rbbtake">
<link rel="stylesheet" href="${versionedAsset('styles.css')}"><link rel="stylesheet" href="${versionedAsset('for-ai/styles.css')}"><script src="${versionedAsset('app.js')}" defer></script></head>
<body id="top"><a class="skip" href="#main">本文へ移動</a><div class="shell">
<header class="site-header"><div class="profile-heading"><h1>${esc(d.profile.nameJa)}<span lang="en">${esc(d.profile.nameEn)}</span></h1><p class="affiliation">${d.profile.title.split(' / ').map(role=>`<span class="profile-role">${esc(role)}</span>`).join(' /<wbr> ')}<span class="company">${link(d.profile.affiliationUrl,d.profile.affiliation)}</span></p></div></header>
<nav class="navigation" aria-label="メインナビゲーション">${nav.map(([id,en,ja])=>`<a href="#${id}" data-section="${id}"><span class="nav-en" lang="en">${en}</span><span class="nav-ja">${navLabel(id,ja)}</span></a>`).join('')}</nav>
<main id="main">
<section id="about" aria-label="プロフィール">
  <div class="profile-column">
    <h2 class="column-heading">プロフィール<span lang="en">About</span></h2>
    <div class="about-content">${d.profile.bio.split('\n\n').map(p=>`<p>${esc(p)}</p>`).join('')}</div>
    ${profileHistory}
    <div class="about-actions"><a href="#works" data-section-link="works">制作・研究を見る →</a><a href="#contact" data-section-link="contact">制作・技術の相談 →</a></div>
  </div>
</section>
<section id="works" aria-label="制作・研究">${sectionHead('Works','制作・研究')}<nav class="works-navigation" aria-label="制作・研究の分類"><a href="#production" data-work-section="production">制作</a><a href="#research" data-work-section="research">研究</a><a href="#publications" data-work-section="publications">論文・書籍・特許</a></nav>
<div id="production" data-work-panel aria-label="制作">${sub('Projects','制作')}<div class="filters" hidden><label>作品を探す<input id="search" type="search" placeholder="作品名・技術・担当で検索" autocomplete="off"></label><label>年<select id="year"><option value="all">すべての年</option>${years.map(y=>`<option value="${y}">${y}</option>`).join('')}</select></label><p id="result-count" aria-live="polite">${d.works.length}件</p></div><div class="works-grid">${works}</div><p id="no-results" hidden>該当する作品がありません。<button type="button" id="reset-search">条件をクリア</button></p><a class="section-next" href="#research" data-section-link="research">京都大学時代の取り組みへ <span aria-hidden="true">↓</span></a></div>
<div id="research" data-work-panel aria-label="研究">${sub('Early Works / Research','京都大学時代の取り組み')}${research}</div>
<div id="publications" data-work-panel aria-label="論文・書籍・特許"><h3 class="work-category-heading">論文・書籍・特許<span lang="en">Publications & Patents</span></h3>${sub('Journal Articles','学術雑誌',`${d.publications.length}件`)}${d.publications.map(publication).join('')}${sub('Review Articles','解説')}${d.reviewArticles.map(publication).join('')}${sub('Books / Chapters','書籍')}${d.books.map(publication).join('')}${sub('International Conferences','国際会議')}${d.internationalConferences.map(publication).join('')}${sub('Doctoral Thesis','博士論文・要約公開')}${d.theses.map(publication).join('')}${sub('Patents & Grants','特許・予算')}${d.patents.map(p=>`<p class="record patent">${link(p.url,p.title)}（${esc(p.number)} / ${esc(p.status)}）</p>`).join('')}${d.grants.map(g=>`<div class="record"><p>${esc(g.period)} — ${esc(g.title)}</p>${g.note ? `<p>${esc(g.note)}</p>` : ''}<p>受給：${esc(g.recipient)}</p></div>`).join('')}</div>
</section>
<section id="talks" aria-label="登壇・メディア">
  ${sectionHead('Talks & Media','登壇・メディア')}
  <div class="spread">
    <div>${appearanceGroup('講演・登壇','Talks',d.talks)}${appearanceGroup('ラジオ','Radio',radio)}</div>
    ${appearanceGroup('テレビ','Television',tv)}
  </div>
</section>
<section id="awards" aria-label="受賞歴">
  ${sectionHead('Awards & Honors','受賞歴')}
  <div class="award-grid">${awards}</div>
</section>
<section id="contact" aria-label="お問い合わせ">
  ${sectionHead('Contact','お問い合わせ')}
  <div class="spread">
    <div>
      ${columnHeading('制作・技術のご相談','Inquiries')}
      <div class="contact-content">
        <p>${esc(d.profile.contact.introduction)}</p>
        <p>${esc(d.profile.contact.scope)}</p>
        <p>気軽なご相談は、XやInstagramのDMでも受け付けています。</p>
        <div class="social">${social}</div>
      </div>
    </div>
    <div>
      ${columnHeading('制作のご依頼','Project requests')}
      <div class="contact-content">
        <p>制作のご依頼は、所属するAbstract Engineを通じて承ります。会社の窓口をご利用の場合は、お問い合わせ内容に「竹森宛」とご記入ください。</p>
        ${link(d.profile.contact.url,'会社の窓口に相談する','detail-link')}
        <p class="contact-note">Abstract Engineの問い合わせフォームが開きます。</p>
      </div>
    </div>
  </div>
</section>
<section id="for-ai" aria-label="For AI・詳細プロフィール">${aiBody}</section>
</main><aside class="follow-panel" aria-label="SNSでフォロー"><div><p class="eyebrow">FOLLOW</p><h2>制作の続きは、SNSで。</h2><p>作品や活動に興味を持ってくださった方へ。</p></div><div class="social">${social}</div></aside><footer><div><p>© 2026 Tatsuya Takemori</p><p class="fine">AIを活用して制作・更新しています。</p></div><div class="footer-links">${socialSecondary}<a href="#top">ページ上部へ ↑</a></div></footer>
</div>
<aside id="work-preview" role="tooltip" hidden></aside>
<dialog id="work-dialog" aria-labelledby="detail-title">
  <div class="work-controls">
    <div class="work-pager">
      <button type="button" data-previous aria-label="前の作品">←</button>
      <span class="work-position" aria-live="polite"></span>
      <button type="button" data-next aria-label="次の作品">→</button>
    </div>
    <button type="button" data-close aria-label="閉じる">×</button>
  </div>
  <div class="work-detail"></div>
</dialog>
</body></html>`;
fs.writeFileSync(path.join(root, 'index.html'), html);
buildResearchPages({root, data:d, images, stylesheet:versionedAsset('styles.css')});
console.log(`Built index.html: ${d.works.length} works, ${d.researchWorks.length} research projects; all image files present.`);

buildForAI({root,data:d});
