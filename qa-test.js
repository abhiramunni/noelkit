/* NoelKit QA — headless jsdom, no external resources.
   Ground truth (hand-verified 1 Dec 2026):
   - Christmas Day: Friday 25 Dec 2026. Today 1 Dec 2026 -> door 1 openable,
     doors 2-24 locked; countdown days = floor((XMAS-now)/86400000).
   - Gifts seeded (4): Amma shawl 1499 bought, Appa coffee set 899 idea,
     Best friend board game 1299 idea, Colleague desk plant 499 wrapped.
     Planned = 1499+899+1299+499 = 4196. Spent (bought+wrapped) = 1499+499 = 1998.
   - Dinner defaults: guests 8, all picks index 0:
     drink mulled grape juice 40, starter chicken 65 90, main chicken roast 180,
     rice ghee rice 50, dessert plum cake 70, sweets kalkals 60 -> 490 pp -> 3920.
     Guest 9 -> 4410. Main -> appam & stew (120) -> (40+90+120+50+70+60)*8 = 3440.
     Shop list first item: mulled grape juice 150*8 = 1200 ml.
   - Decor seeded (8): planned = 2500+600+250+400+1200+300+350+500 = 6100.
     Done: tree 2500, lights 600, candles 350 -> spent 3450.
   - Party guests seeded: 2. Carols: 8. Guides: 6. Sales: 5.
   - Budget: spent = 1998 + 3450 + 3920 + 0 = 9368 of 15000 -> 62%, 5632 left.
   - Stats: doors 0/24, gifts 2/4, decor 3/8, spend 9368.
*/
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/hatch/workspace/publish/washkit/node_modules/jsdom');

const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => { const m = (e.detail && e.detail.stack ? e.detail.stack.split('\n')[0] : e.message); if (m.indexOf('getContext') === -1) { errors.push('jsdomError: ' + m); } });
vc.on('error', e => errors.push('console.error: ' + e));

const dom = new JSDOM(html, {
  url: 'https://example.com/',
  runScripts: 'dangerously',
  virtualConsole: vc,
  beforeParse(window) {
    window.confirm = () => true;
    if (window.Element && window.Element.prototype) {
      window.Element.prototype.scrollIntoView = function () {};
    }
    window.document.execCommand = () => true;
  }
});
const { window } = dom;
const { document } = window;

let pass = 0, fail = 0;
function t(name, cond, extra) {
  if (cond) { pass++; }
  else { fail++; console.log('FAIL: ' + name + (extra !== undefined ? ' — ' + extra : '')); }
}
function txt(id) { const el = document.getElementById(id); return el ? el.textContent.trim() : null; }
function fire(el, type) { el.dispatchEvent(new window.Event(type, { bubbles: true, cancelable: true })); }
function click(el) { el.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); }
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

(async () => {
  await sleep(300);

  // --- boot / no errors ---
  t('no jsdom errors on load', errors.length === 0, errors.join(' | '));
  t('title present', document.title.indexOf('NoelKit') === 0);
  t('hero headline present', document.querySelector('.hero h1').textContent.indexOf('Christmas, at home') === 0);
  t('no pictographic emoji in rendered text', !/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/u.test(document.body.textContent));
  t('no "undefined" rendered in visible text', (() => { const c = document.body.cloneNode(true); c.querySelectorAll('script,style').forEach(e => e.remove()); return c.textContent.indexOf('undefined') === -1; })());
  t('intro present', !!document.getElementById('intro'));

  // --- countdown ---
  const expDays = Math.floor((new Date(2026, 11, 25, 0, 0, 0) - new Date()) / 86400000);
  t('countdown days match hand calc', txt('cdD') === String(expDays), 'cdD=' + txt('cdD') + ' exp=' + expDays);
  t('countdown hours are 2 digits', /^\d{2}$/.test(txt('cdH') || ''), txt('cdH'));

  // --- advent doors (today = 1 Dec 2026) ---
  const doors = document.querySelectorAll('#doorGrid .door');
  t('24 doors rendered', doors.length === 24, 'got ' + doors.length);
  t('door 1 is today and enabled', !doors[0].disabled && doors[0].classList.contains('today'));
  t('door 2 locked', doors[1].disabled && doors[1].classList.contains('locked'));
  t('door 24 locked', doors[23].disabled);
  t('door count starts 0 of 24', txt('doorCount') === '0 of 24 doors', txt('doorCount'));
  t('today label mentions December', (txt('todayLabel') || '').indexOf('December') > -1, txt('todayLabel'));

  // --- sale radar ---
  const sales = document.querySelectorAll('#saleRadar .sale');
  t('5 sale cards', sales.length === 5, 'got ' + sales.length);
  const radarTxt = document.getElementById('saleRadar').textContent;
  t('radar has Nykaa Pink Friday', radarTxt.indexOf('Nykaa') > -1);
  t('radar has Myntra EORS 5 Dec', radarTxt.indexOf('Myntra') > -1 && radarTxt.indexOf('5 Dec') > -1);
  t('radar has Flipkart Buy Buy', radarTxt.indexOf('Flipkart') > -1);
  t('radar has AJIO', radarTxt.indexOf('AJIO') > -1);

  // --- gifts ---
  t('4 gifts seeded', document.querySelectorAll('#giftList .row').length === 4);
  t('gift planned/spent pill', txt('giftTotalPill') === '₹4,196 planned · ₹1,998 spent', txt('giftTotalPill'));

  // --- dinner defaults ---
  t('dinner cost default 3920', txt('dinnerCost') === '₹3,920', txt('dinnerCost'));
  t('guest count 8', txt('guestCount') === '8');
  const shopItems = document.querySelectorAll('#shopList .check');
  t('6 shopping items', shopItems.length === 6, 'got ' + shopItems.length);
  t('shop item 1 is 1200 ml mulled grape juice', shopItems[0].textContent.indexOf('1,200 ml') > -1 || shopItems[0].textContent.indexOf('1200 ml') > -1, shopItems[0].textContent.trim().slice(0, 80));

  // --- decor ---
  t('8 decor jobs', document.querySelectorAll('#decorList .check').length === 8);
  t('decor pill', txt('decorTotalPill') === '₹3,450 spent · ₹6,100 planned', txt('decorTotalPill'));

  // --- party / carols / guides ---
  t('2 party guests seeded', document.querySelectorAll('#guestList .dish').length === 2);
  t('8 carols', document.querySelectorAll('#carolList .carol').length === 8);
  t('6 guides', document.querySelectorAll('#guideGrid .guide').length === 6);
  t('3 card messages, first shown', (txt('cardText') || '').indexOf('Merry Christmas! May your home be warm') === 1, (txt('cardText') || '').slice(0, 50));

  // --- budget ---
  t('budget pct 62%', txt('budgetPct') === '62%', txt('budgetPct'));
  t('budget spent line', txt('budgetSpentLine') === '₹9,368 of ₹15,000', txt('budgetSpentLine'));
  t('budget left line', (txt('budgetLeftLine') || '').indexOf('₹5,632 left') === 0, txt('budgetLeftLine'));

  // --- stats ---
  t('stat doors 0 / 24', txt('stDoors') === '0 / 24', txt('stDoors'));
  t('stat gifts 2 / 4', txt('stGifts') === '2 / 4', txt('stGifts'));
  t('stat decor 3 / 8', txt('stDecor') === '3 / 8', txt('stDecor'));
  t('stat spend 9368', txt('stSpend') === '₹9,368', txt('stSpend'));

  // --- interactions: door modal ---
  click(doors[0]);
  t('door modal opens with day 1 title', document.getElementById('doorModal').classList.contains('show') && txt('doorTitle') === 'Set your Christmas budget', txt('doorTitle'));
  click(document.getElementById('doorDoneBtn'));
  t('door 1 marked done', txt('doorCount') === '1 of 24 doors', txt('doorCount'));
  t('stat doors now 1 / 24', txt('stDoors') === '1 / 24', txt('stDoors'));

  // --- interactions: gift status cycle (Amma bought -> wrapped -> tree -> idea) ---
  function firstStatusBtn(){ return document.querySelector('#giftList .row .status'); }
  click(firstStatusBtn());
  t('gift status bought -> wrapped', firstStatusBtn().textContent === 'Wrapped', firstStatusBtn().textContent);
  t('spent unchanged while wrapped', txt('giftTotalPill') === '₹4,196 planned · ₹1,998 spent', txt('giftTotalPill'));
  click(firstStatusBtn()); click(firstStatusBtn());
  t('gift status wrapped -> tree -> idea', firstStatusBtn().textContent === 'Idea', firstStatusBtn().textContent);
  t('spent drops by 1499 after idea', txt('giftTotalPill') === '₹4,196 planned · ₹499 spent', txt('giftTotalPill'));

  // --- interactions: add a gift ---
  document.getElementById('gFor').value = 'Neighbour';
  document.getElementById('gIdea').value = 'Fruit basket';
  document.getElementById('gPrice').value = '750';
  fire(document.getElementById('giftForm'), 'submit');
  t('gift added (5 rows)', document.querySelectorAll('#giftList .row').length === 5);
  t('planned rises to 4946', (txt('giftTotalPill') || '').indexOf('₹4,946 planned') === 0, txt('giftTotalPill'));

  // --- interactions: dinner guests + menu pick ---
  click(document.getElementById('guestPlus'));
  t('9 guests -> dinner 4410', txt('dinnerCost') === '₹4,410', txt('dinnerCost'));
  click(document.getElementById('guestMinus'));
  t('back to 8 guests -> 3920', txt('dinnerCost') === '₹3,920', txt('dinnerCost'));
  const mainCourse = document.querySelectorAll('#menuCourses .course')[2];
  const mainChips = mainCourse.querySelectorAll('.chip');
  click(mainChips[1]);
  t('main -> appam & stew, dinner 3440', txt('dinnerCost') === '₹3,440', txt('dinnerCost'));
  t('shop list main updated', document.querySelectorAll('#shopList .check')[2].textContent.indexOf('Appam & vegetable stew') > -1);

  // --- interactions: decor tick ---
  const decorBoxes = document.querySelectorAll('#decorList input[type=checkbox]');
  t('decor done starts at 3 checked', Array.from(decorBoxes).filter(x => x.checked).length === 3);
  decorBoxes[2].checked = true; fire(decorBoxes[2], 'change');
  t('decor star ticked -> spent 3700', txt('decorTotalPill') === '₹3,700 spent · ₹6,100 planned', txt('decorTotalPill'));

  // --- interactions: card writer cycles ---
  click(document.getElementById('cardNextBtn'));
  t('card 2 shown', (txt('cardText') || '').indexOf('Ho ho ho') === 1, (txt('cardText') || '').slice(0, 40));

  // --- interactions: guide expands ---
  const g0 = document.querySelector('#guideGrid .guide');
  click(g0);
  t('guide expands on click', g0.classList.contains('open'));

  // --- interactions: party add guest ---
  document.getElementById('pName').value = 'Aunt Latha';
  document.getElementById('pBrings').value = 'Payasam';
  fire(document.getElementById('partyForm'), 'submit');
  t('guest added (3)', document.querySelectorAll('#guestList .dish').length === 3);

  // --- interactions: remove samples ---
  click(document.getElementById('removeSamplesBtn'));
  t('samples removed: gifts back to 1 (added one kept)', document.querySelectorAll('#giftList .row').length === 1, 'rows=' + document.querySelectorAll('#giftList .row').length);
  t('decor samples removed', document.querySelectorAll('#decorList .check').length === 0);

  // --- intro skip + coach ---
  click(document.getElementById('introSkip'));
  t('intro hides on skip', document.getElementById('intro').classList.contains('hide'));
  await sleep(700);
  t('coach appears after intro', document.getElementById('coachModal').classList.contains('show'), 'coach shown=' + document.getElementById('coachModal').classList.contains('show'));
  t('coach step 1 title', txt('coachTitle') === 'Start with the advent calendar', txt('coachTitle'));
  click(document.getElementById('coachNextBtn'));
  t('coach step 2', txt('coachTitle') === 'Then the gift list and dinner', txt('coachTitle'));
  click(document.getElementById('coachSkipBtn'));
  t('coach closes on skip', !document.getElementById('coachModal').classList.contains('show'));

  // --- erase (last: resets state) ---
  click(document.getElementById('eraseBtn'));
  t('erase resets gifts to 4 seeds', document.querySelectorAll('#giftList .row').length === 4);
  t('erase resets budget spent line', txt('budgetSpentLine') === '₹9,368 of ₹15,000', txt('budgetSpentLine'));

  console.log('\nNoelKit QA: ' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log('QA CRASH: ' + (e && e.stack || e)); process.exit(2); });
