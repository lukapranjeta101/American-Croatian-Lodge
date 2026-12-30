import { readFileSync } from 'node:fs';
import { lodge as L, photos } from './site.mjs';
const files = JSON.parse(readFileSync(new URL('./photo-sizes.json', import.meta.url)));

/* Building blocks */
// Where a photo sits: [width on desktop (vw), width on phones (vw), shape of its box (width / height)].
// Browsers use this to fetch a file that is sharp enough, including the part cropped away.
const boxes = {
  full: [100, 100, 1.8, 0.85], banner: [100, 100, 2.5, 1], big: [30, 57, 0.77], small: [18, 34, 0.8],
  wide: [54, 87, 1.6], a: [18, 34, 0.75], b: [30, 55, 0.71], t1: [21, 42, 1.33, 0.8], t3: [27, 75, 1.5],
};
const img = (key, { box = 'big', pos = '', decorative = false } = {}) => {
  const { w, h, widths } = files[key];
  const [desk, phone, shape, phoneShape = shape] = boxes[box];
  const need = (vw, s) => Math.round(vw * Math.max(1, w / h / s));
  const eager = box === 'full';
  return `<img src="img/${key}-1200.webp" srcset="${widths.map((x) => `img/${key}-${x}.webp ${x}w`).join(', ')}" sizes="(max-width: 62rem) ${need(phone, phoneShape)}vw, ${need(desk, shape)}vw" width="${w}" height="${h}" alt="${decorative ? '' : photos[key]}"${pos ? ` style="object-position:${pos}"` : ''}${eager ? ' fetchpriority="high" decoding="sync"' : ' loading="lazy" decoding="async"'}>`;
};
const arrow = '<svg class="ring" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31"/><path d="M23 32h18m-4-4 4 4-4 4"/></svg>';
const go = (href, text) => `<a class="go caps" href="${href}"><span>${text}</span>${arrow}</a>`;
const ghost = (text) => `<p class="ghost" aria-hidden="true"><span>${text}</span></p>`;

const hero = (lines, photo, { pos, link, short, open } = {}) => `
<section class="hero${short ? ' short' : ''}${open ? ' open' : ''}">
  <picture><source media="(max-width: 40rem) and (orientation: portrait)" srcset="img/${photo}-tall.webp">${img(photo, { box: 'full', pos })}</picture>
  <h1>${lines.map((l) => `<span>${l}</span>`).join(' ')}</h1>
  ${link ? `<a class="round caps" href="${link[0]}">${link[1]}</a>` : ''}
</section>`;

const banner = (href, small, title, photo, pos) => `
<a class="banner" href="${href}">
  ${img(photo, { box: 'banner', pos, decorative: true })}
  <span class="caps">${small}</span>
  <strong>${title}</strong>${arrow}
</a>`;

const place = (photo, box) => { const [key, opts] = [].concat(photo); return img(key, { ...opts, box }); };
// Script title, italic line, text and two photos of different sizes.
const feature = ({ script, line, text, link, big, small, flip, stone, phrase, id, level = 2 }) => `
<section class="feature${flip ? ' flip' : ''}${stone ? ' stone' : ''}"${id ? ` id="${id}"` : ''}>
  <div class="feature-grid">
    <div class="feature-text">
      <h${level}><span class="script">${script}</span> <span class="line">${line}</span></h${level}>
      ${text}
      ${link ? go(...link) : ''}
    </div>
    <figure class="big">${place(big, flip && !small ? 'wide' : 'big')}</figure>
    ${small ? `<figure class="small">${place(small, 'small')}</figure>` : ''}
  </div>
  ${phrase ? ghost(phrase) : ''}
</section>`;

const crest = `<svg class="crest" viewBox="0 0 120 120" role="img" aria-label="Dedicated 1984">
  <path d="M60 4c12 0 20 8 21 18h17v17c10 1 18 9 18 21s-8 20-18 21v17H81c-1 10-9 18-21 18s-20-8-21-18H22V81C12 80 4 72 4 60s8-20 18-21V22h17C40 12 48 4 60 4z"/>
  <g transform="translate(45 42) scale(6)">${[...Array(25)].map((_, i) => i % 2 ? '' : `<path class="fill" d="M${i % 5} ${i / 5 | 0}h1v1h-1z"/>`).join('')}</g>
  <text x="29" y="63">19</text><text x="91" y="63">84</text></svg>`;

const quotes = `
<section class="quotes">
  <h2 class="script">Kind words</h2>
  <div>${[
    ['Food was served family style and staff was happy to bring more when we ran out.', 'Mario E'],
    ['The main seating area is so big and the stage and dance floor are huge as well.', 'Marisa'],
    ['The food is awesome, and the staff really take care of you.', 'Jude S'],
  ].map(([q, n]) => `<blockquote><p>“${q}”</p><footer class="caps">${n}</footer></blockquote>`).join('')}</div>
</section>`;

const askBanner = banner('contact.html', 'Tell us when', 'Ask About Your Date', 'blackGold');

const halls = (id) => feature({
  id, script: 'Main Hall', line: `Seats up to ${L.mainHall}`, big: 'mainHall', small: ['evening'],
  text: '<p>A full stage with steps down to the dance floor, a bar, and room for the whole guest list at long tables or rounds. Made for weddings, galas, concerts and award dinners.</p>',
}) + feature({
  script: 'West End Hall', line: `Seats up to ${L.westHall}`, big: 'westHall', small: ['chairs'], flip: true, stone: true,
  text: '<p>Its own dance floor and a recessed stage, at a size where you can greet every table. Lovely for showers, baptisms, birthdays, anniversaries and smaller weddings.</p>',
  phrase: 'Two halls under one roof.',
});

const faq = [
  ['Do we need to be Croatian, or members?', 'No. The halls are open to anyone who wants to book them.'],
  ['Can we hold the ceremony here too?', 'Yes. You can have the ceremony and the reception on site.'],
  ['Do you cater?', 'Yes, we cook in-house. Meals can be served family style, plated or as a buffet.'],
  ['Can we serve food from our own culture?', 'Tell us what you have in mind when you ask about your date, including any religious or dietary rules, and we’ll tell you what our kitchen can cook and what an outside caterer could bring.'],
  ['Is there parking?', 'Yes, on site.'],
  ['Do you have sound and AV equipment?', 'Yes. Let us know what your band, DJ or speaker needs.'],
  ['Where can out-of-town guests stay?', 'We don’t have rooms, but there are hotels nearby we can recommend.'],
  ['How early should we book?', 'As early as you can, especially for a Saturday between May and October.'],
];

export const pages = [
  {
    file: 'index.html',
    title: 'American Croatian Lodge | Wedding and banquet halls in Eastlake, Ohio',
    description: `Two banquet halls near Lake Erie in Eastlake, Ohio, for weddings, parties, fundraisers and cultural celebrations of up to ${L.mainHall} guests. Everyone is welcome.`,
    body: `
${hero(['Built by Croatians', 'Open to every family'], 'exterior', { pos: '35% 60%', open: true, link: ['weddings.html', 'Explore weddings'] })}
<section class="intro">
  ${crest}
  <div class="intro-grid">
    <figure class="a">${img('evening', { box: 'a' })}</figure>
    <figure class="b">${img('firstDance', { box: 'b', pos: '52% 50%' })}</figure>
    <figure class="c">${img('centerpiece', { box: 'small' })}</figure>
    <div class="intro-text">
      <h2 class="line">The American Croatian Lodge is a family celebration hall near Lake Erie, half an hour east of downtown Cleveland.</h2>
      <p>Cleveland’s Croatian community built it for their own weddings, feasts and dances. Today families of every background hold theirs here too, with up to ${L.mainHall} guests at the table.</p>
    </div>
  </div>
  ${ghost('Dobro došli. Welcome. Bienvenidos. Benvenuti.')}
</section>
${banner('contact.html', 'Come and see it', 'Book a Tour of the Lodge', 'stage', '50% 60%')}
<section class="known">
  <h2 class="script">At the lodge, you can count on</h2>
  <ul>
    <li><h3>Welcome</h3><p>Whatever your background, you are a guest here</p></li>
    <li><h3>Room</h3><p>Up to ${L.mainHall} seated in the Main Hall</p></li>
    <li><h3>Good food</h3><p>Cooked in our kitchen, often served family style</p></li>
    <li><h3>Music</h3><p>A full stage and a wide dance floor</p></li>
    <li><h3>Ease</h3><p>Ceremony, dinner, dancing and parking in one place</p></li>
  </ul>
</section>
<section class="moment">
  ${img('fog', { box: 'banner', pos: '50% 60%' })}
  <h2>From the first toast to the last song, the whole night happens under one roof.</h2>
  ${go('#rooms', 'Explore the halls')}
</section>
<section class="traditions stone">
  <figure class="t1">${img('cake', { box: 't1', pos: '50% 60%' })}</figure>
  <figure class="t2">${img('aisle', { box: 'small', pos: '50% 30%' })}</figure>
  <figure class="t3">${img('navyGold', { box: 't3' })}</figure>
  <div>
    <h2>Bring your traditions with you. A kolo, a hora, a dabke or a baraat. Your grandmother’s recipes, your priest, your imam or your rabbi. Tell us what matters to your family, and we will plan the room, the kitchen and the evening around it.</h2>
  </div>
</section>
${feature({
  script: 'Weddings', line: 'Invite the whole family.', big: 'sparklers', small: ['chairs'],
  text: '<p>Marry here or arrive from your church, temple or mosque. Sit down to dinner, fill the dance floor, and leave between two lines of sparklers.</p>',
  link: ['weddings.html', 'Learn more'], phrase: 'Dance until the last song.',
})}
${askBanner}
${feature({
  script: 'Parties', line: 'Every good reason to gather', big: 'violet', small: ['casino'], flip: true, stone: true,
  text: '<p>Baptisms, quinceañeras, golden anniversaries, fundraisers and festivals. In 2026 alone the lodge’s calendar had an Eagle Scout dinner, an R&amp;B concert and a casino night for the Lake Humane Society.</p>',
  link: ['events.html', 'Learn more'], phrase: 'Every family, every feast.',
})}
${feature({
  id: 'rooms', script: 'The Halls', line: 'One grand, one intimate', big: ['wisteria', { pos: '50% 80%' }], small: ['goldChairs', { pos: '36% 50%' }],
  text: `<p><b>Main Hall</b> seats up to ${L.mainHall}, with a full stage, a bar and a wide dance floor.</p><p><b>West End Hall</b> seats up to ${L.westHall}, with a dance floor and stage of its own.</p>`,
  link: ['weddings.html#halls', 'See both halls'],
})}
<section class="triptych stone">
  <div class="panels" role="img" aria-label="${photos.archive}">${'<span><img src="img/archive-2000.webp" alt="" width="2800" height="1773" loading="lazy" decoding="async"></span>'.repeat(3)}</div>
  <h2><span class="script">Our heritage</span> <span class="line">Cleveland’s Croatian families have always built places to gather. They dedicated today’s lodge in September 1984, and it has been full of weddings ever since.</span></h2>
  ${go('heritage.html', 'Read our story')}
</section>
${quotes}
<section class="visit">
  <h2><span class="script">Visit us</span> <span class="line">${L.street}, ${L.city}</span></h2>
  <p>The best way to judge a hall is to stand in it. Call <a class="nb" href="tel:${L.tel}">${L.phone}</a> and we’ll find a time to show you around.</p>
  ${go('contact.html', 'Plan a visit')}
  ${ghost('Make yourself at home.')}
</section>`,
  },
  {
    file: 'weddings.html',
    title: 'Weddings | American Croatian Lodge, Eastlake, Ohio',
    description: `Hold your ceremony and reception in Eastlake, Ohio, with in-house catering, a stage, a large dance floor and seating for up to ${L.mainHall}.`,
    body: `
${hero(['A wedding', 'for the whole family'], 'fog', { pos: '50% 60%', short: true })}
<section class="lead"><h2>Ceremony, dinner and dancing in one place, for a guest list of 80 or ${L.mainHall}.</h2>${go('contact.html', 'Ask about a date')}</section>
${feature({ script: 'The ceremony', line: 'Say it in front of everyone', big: ['aisle', { pos: '50% 20%' }], small: ['cake', { pos: '50% 60%' }], text: '<p>Marry on the stage steps with your guests already seated, or arrive from your church, temple or mosque.</p>' })}
${feature({ script: 'The feast', line: 'Cooked here, passed around the table', big: 'centerpiece', small: ['navyGold'], flip: true, stone: true, text: '<p>Dinner comes family style, plated or as a buffet, with a full bar. Halal, kosher, vegetarian or a family recipe: mention it in your first message and we’ll talk it through.</p>' })}
${feature({ script: 'The dancing', line: 'A stage, and the floor to go with it', big: ['firstDance', { pos: '52% 50%' }], small: ['sparklers'], text: '<p>A band or DJ on the stage and a wide floor in front of it. When it’s time to go, leave between two lines of sparklers.</p>', phrase: 'Dance until the last song.' })}
<section class="moment slim">${img('stage', { box: 'banner', pos: '50% 50%' })}<h2>Two families, two cultures? Tea ceremonies, money dances, a canopy or a horse at the door: tell us early, and we’ll plan the evening around them.</h2></section>
<div id="halls">${halls()}</div>
${quotes}
${askBanner}`,
  },
  {
    file: 'events.html',
    title: 'Parties, fundraisers and company events | American Croatian Lodge',
    description: 'Quinceañeras, birthdays, showers, cultural festivals, fundraisers, concerts and company dinners in Eastlake, Ohio.',
    body: `
${hero(['Every family', 'Every feast'], 'navyGold', { pos: '30% 50%', short: true })}
<section class="lead"><h2>From a baby shower in West End Hall to a gala for ${L.mainHall} in the Main Hall.</h2>${go('contact.html', 'Ask about a date')}</section>
${feature({ script: 'Milestones', line: 'The birthdays that end in zero, and all the others', big: 'violet', small: ['chairs'], text: '<p>Baptisms, first birthdays, quinceañeras, graduations, retirements and golden anniversaries.</p>' })}
${feature({ script: 'Festivals', line: 'Room for your whole community', big: ['stage', { pos: '50% 50%' }], flip: true, stone: true, text: '<p>A stage, a kitchen and a dance floor under one roof. Diwali, Eid, Lunar New Year, Orthodox Christmas, independence days: ask us about your date.</p>', phrase: 'Dobro došli. Welcome. Witamy. Fáilte.' })}
${feature({ script: 'Fundraisers', line: 'Fill the hall for a good cause', big: 'casino', small: ['crowd'], text: '<p>Dinner for hundreds, tables for the silent auction and a stage for the thank-yous.</p>' })}
${feature({ script: 'Company events', line: 'Work, with better food', big: 'blackGold', flip: true, stone: true, text: '<p>Holiday parties, award dinners, conferences and presentations, with sound and AV equipment on hand and parking on site.</p>' })}
<section class="year">
  <h2><span class="script">In 2026</span> <span class="line">Some of the public events on our calendar</span></h2>
  <ul>${[
    ['Feb 28', 'Eagle Scout recognition dinner', 'Lake Erie Council, Scouting America'],
    ['Apr 25', 'Melrose Eve in concert', 'R&amp;B and soul'],
    ['Oct 24', 'Croatian American Sports Hall of Fame', 'Induction banquet'],
    ['Oct 30', 'Black Cat Bash', 'Casino night for the Lake Humane Society'],
  ].map(([d, t, s]) => `<li><time class="caps">${d}</time><strong>${t}</strong><span>${s}</span></li>`).join('')}</ul>
</section>
${askBanner}`,
  },
  {
    file: 'heritage.html',
    title: 'Our heritage | American Croatian Lodge, Eastlake, Ohio',
    description: 'How Cleveland’s Croatian community built the American Croatian Lodge, and what you’ll find inside, including the Croatian Heritage Museum and Library.',
    body: `
${hero(['They came for work', 'They stayed for each other'], 'archive', { pos: '50% 45%', short: true })}
<section class="lead"><h2>By 1940 more than 12,500 Croatians lived in Cleveland. They held their weddings, dances and meetings in halls they paid for themselves.</h2></section>
${feature({ script: 'The lodge', line: 'Dedicated in September 1984', big: 'mainHall', small: ['crowd'], stone: true, text: '<p>The building on Lakeshore Boulevard cost the community more than $2.5 million, and it has been the center of Croatian life in Northeast Ohio since.</p><p>A hall like this only makes sense when it’s full. That’s why the doors are open to every community that needs a room big enough for its own people.</p>', phrase: 'Built to bring people together.' })}
<section class="year">
  <h2><span class="script">Look around</span> <span class="line">What you’ll find inside</span></h2>
  <ul class="wide-list">
    <li><strong>The lobby fountain</strong><span>You’ll meet your guests here, beneath the red and white checkered crest of Croatia.</span></li>
    <li><strong>Croatian Heritage Museum and Library</strong><span>Folk dress, dolls, books and photographs, looked after since 1983.</span></li>
    <li><strong>The Stepinac statue</strong><span>A larger-than-life figure of Cardinal Aloysius Stepinac by the sculptor Joseph Turkaly.</span></li>
    <li><strong>Dubrovnik Garden Restaurant</strong><span>Croatian and Central European cooking. Call <a class="nb" href="tel:${L.tel}">${L.phone}</a> for current hours.</span></li>
  </ul>
</section>
${banner('contact.html', 'Come and see it', 'Book a Tour of the Lodge', 'stage', '50% 60%')}`,
  },
  {
    file: 'contact.html',
    plain: true,
    title: 'Ask about a date | American Croatian Lodge, Eastlake, Ohio',
    description: `Check a date or arrange a tour at the American Croatian Lodge, ${L.street}, ${L.city}. ${L.phone}.`,
    body: `
<section class="ask" id="ask">
  <div class="ask-side">
    <h1><span class="script">Say hello</span> <span class="line">Ask about a date or book a tour</span></h1>
    <p>Fill in what you know. Guesses are fine.</p>
    <dl><dt class="caps">Phone</dt><dd><a href="tel:${L.tel}">${L.phone}</a></dd><dt class="caps">Office hours</dt><dd>${L.office}</dd><dt class="caps">Address</dt><dd>${L.street}<br>${L.city}</dd></dl>
    ${go(L.map, 'Get directions')}
  </div>
  <form id="ask-form" data-email="${L.email}">
    <label>Your name<input name="name" enterkeyhint="next" autocomplete="name" required></label>
    <label>Email<input name="email" type="email" autocomplete="email" required></label>
    <label>Phone<input name="phone" type="tel" autocomplete="tel"></label>
    <label>What are you celebrating?<input name="occasion" list="occasions" required></label>
    <datalist id="occasions"><option>Wedding<option>Quinceañera<option>Birthday<option>Shower<option>Baptism<option>Anniversary<option>Cultural celebration<option>Fundraiser<option>Company event<option>Tour of the lodge</datalist>
    <label>Date you’d like<input name="date" type="date" required></label>
    <label>Number of guests<input name="guests" type="number" min="1" max="${L.mainHall}" inputmode="numeric" required></label>
    <label class="wide">Food, music, ceremony, languages: what should we know?<textarea name="notes" rows="5"></textarea></label>
    <div class="wide"><button class="solid caps" type="submit">Write my email</button><p class="hint">This opens a message to the lodge in your email app, ready for you to send.</p></div>
    <div class="wide result" hidden tabindex="-1"><p><b>Your message is ready.</b> If your email app didn’t open, copy this and send it to <a href="mailto:${L.email}">${L.email}</a>.</p><pre></pre><button class="solid caps" type="button">Copy message</button></div>
  </form>
</section>
<section class="faq stone"><h2 class="script">Before you ask</h2><div>${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>`,
  },
];
