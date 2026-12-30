const past = new Set(['griswold-89']);
const previews = ['poolside-92', 'field-trip-94'];
const colors = {
  'poolside-92': ['#68c9ca','#ffdc7e','#e18bbb','#fffaf6'],
  'drive-in-86': ['#042444','#bb5b5c','#ffdf64','#e9d9c6'],
  'field-trip-94': ['#65c878','#09274b','#ff1685','#fff7ef']
};
const designs = [
  ['griswold-89', 'Griswold ’89', 'Pine Green · Christmas Red · Bone White', [['griswold-original','Original finish']]],
  ['poolside-92', 'Poolside ’92', 'Arctic Teal · Pastel Banana · Lotus Pink · Matte White'],
  ['drive-in-86', 'Drive-In ’86', 'Dark Blue body · Heather Red handle and Labs lettering · Banana Yellow bolts and dot · Bone White lid and Jonezie lettering'],
  ['field-trip-94', 'Field Trip ’94', 'Grass Green · Dark Blue · Hot Pink · Ivory White', [['field-trip-lilac','Lilac & Mandarin']]],
  ['riverside', 'Riverside ’76', 'Heather Red body · Muted Blue handle · Bone White lid and Jonezie lettering · Butter Yellow accents'],
  ['boardwalk', 'Boardwalk Pop', 'Blue body with a cherry red handle', [['boardwalk-red','Cherry Red'],['boardwalk-marine','Marine Blue']]],
  ['moonrise', 'Moonrise Motel', 'Muted blue with a periwinkle lid and orange handle'],
  ['deluxe', 'Drive-In Deluxe', 'Red body with a pale blue lid and tan handle'],
  ['midnight-drive', 'Midnight Drive-In', 'Dark blue with a cherry red handle'],
  ['seaholm', 'Seaholm ’98', 'Burgundy body and bolts · Bone White lid, handle and lettering · Yellow dot', [['seaholm-matte','Smooth matte'],['seaholm-yellow','Yellow lettering'],['seaholm-handle','Yellow handle'],['seaholm-dot','Yellow dot'],['seaholm-black','Black lid']]],
  ['camp-85', 'Camp ’85', 'Matte black with a yellow handle and burnt orange accents', [['camp-burgundy','Burgundy'],['camp-ember','Ember']]],
  ['sunflower', 'The Sunflower', 'Terracotta with an olive lid and yellow handle'],
  ['marina', 'Marina Sunset', 'Marine blue with terracotta and yellow accents'],
  ['pine', 'Signature Pine', 'Pine green with a pink handle'],
  ['midnight', 'Signature Midnight ’26', 'Dark Blue body and logo backing · Hot Pink handle and dot · Mint Green lid, bolts and Labs lettering · White Jonezie lettering'],
  ['camp-76', 'Camp ’76', 'Pine green with a yellow lid and blue handle'],
  ['strawberry', 'Strawberry Pines', 'Pine green with a pink lid and brown handle'],
  ['trail', 'Trail Marker', 'Pine green with a pale blue lid and orange handle']
].map(([id, name, palette, alternates = []]) => ({ id, name, palette, alternates }));

const $ = id => document.getElementById(id);
const get = id => designs.find(item => item.id === id);
const exteriorFiles = {'drive-in-86':'drive-in-packing', midnight:'midnight-26'};
const src = id => '../assets/products/mini-retro-coolers/' + (exteriorFiles[id] || id) + '.webp?v=studio11';
// Map only verified edition IDs to { file, description } for their open case.
const interiors = {
  midnight: {file:'midnight-26-inside',label:'Studio mockup',description:'Hot Pink vial insert with four upright wells and a horizontal cradle · fitted Dark Blue insert cover · Mint Green lid'},
  'drive-in-86': {file:'drive-in-86-inside',description:'Banana Yellow insert · fitted Dark Blue insert cover matching the body · Bone White lid. All parts matte.'},
  sunflower: {file:'sunflower-inside',description:'Yellow insert · fitted Olive insert cover · Olive lid'},
  'griswold-89': {file:'griswold-89-inside',description:'Christmas Red insert · fitted Pine Green insert cover · Bone White lid'}
};
const dialog = document.querySelector('dialog');
const packingId = 'drive-in-86';
const order = ['poolside-92', 'field-trip-94', packingId, 'griswold-89',
  'riverside', 'seaholm', 'midnight', 'sunflower'];
const archive = [...order.map(get), ...designs.filter(d => !order.includes(d.id))];
const current = () => document.documentElement.classList.contains('packing-banner-active');
const statusOf = id => {
  if (id === packingId && current()) return 'Packing now';
  if (id === 'midnight') return 'Production edition';
  return past.has(id) ? 'Past edition' : '';
};
let selected, opener, opened;
let lastPacking;
function refreshPacking() {
  window.JONEZIE_HOME_SEASONAL?.refresh();
  if (lastPacking === current()) return;
  lastPacking = current();
  $('packing').hidden = $('extra').hidden = !current();
  if (current()) $('feature-art').src = src(packingId);
  if (opened) $('status').textContent = statusOf(opened.id) || 'Colorway archive';
  updateCaptions();
}
function updateCaptions() {
  for (const button of $('grid').children) {
    const id = button.value;
    const active = selected?.id === id;
    const status = [active ? 'Selected preview' : statusOf(id), interiors[id] ? 'See inside' : ''].filter(Boolean).join(' · ');
    button.classList.toggle('chosen',active);
    button.querySelector('small').textContent = status;
    button.setAttribute('aria-label','View ' + get(id).name + (status ? ', ' + status : ''));
  }
}
function choose(id, push = false) {
  selected = get(previews.includes(id) ? id : previews[0]);
  const item = selected;
  $(item.id).checked = true;
  if ($('case-art').getAttribute('src') !== src(item.id)) $('case-art').src = src(item.id);
  $('case-art').alt = item.name + ' closed case. ' + item.palette;
  $('enlarge').setAttribute('aria-label','View larger image of ' + item.name);
  $('selected-name').textContent = item.name;
  $('palette').textContent = item.palette;
  updateCaptions();
  const url = new URL(location.href);
  if (push && url.searchParams.get('color') !== item.id) {
    url.searchParams.set('color',item.id);
    if (url.hash === '#gallery') url.hash = '#cases';
    history.pushState(null,'',url);
  }
}
for (const id of previews) {
  const label = document.createElement('label');
  label.innerHTML = `<input type="radio" name="case" value="${id}" id="${id}">
    <span class="option"><span class="swatches" aria-hidden="true">${colors[id].map(c=>'<i style="background:'+c+'"></i>').join('')}</span>${get(id).name}</span>`;
  label.querySelector('input').onchange = () => choose(id,true);
  $('variants').append(label);
}
function restore() {
  if (dialog.open) dialog.close();
  choose(new URL(location.href).searchParams.get('color'));
}
function details(item,from) {
  opener = from;
  opened = item;
  $('detail-name').textContent = item.name;
  $('status').textContent = statusOf(item.id) || 'Colorway archive';
  $('views').replaceChildren();
  const inside = interiors[item.id];
  const angles = $('angles');
  angles.replaceChildren();
  if (inside) for (const label of ['Closed','Inside']) {
    const button = document.createElement('button');
    button.textContent = label;
    button.onclick = () => show(item.id,item.palette,label === 'Inside');
    angles.append(button);
  }
  function show(id, description, open = false) {
    for (const button of angles.children) button.setAttribute('aria-pressed', String((button.textContent === 'Inside') === open));
    $('views').hidden = open;
    angles.hidden = id !== item.id;
    if (open && inside) {
      $('detail-art').src = src(inside.file);
      $('detail-art').alt = item.name + (inside.label ? ' with lid removed. ' : ' with lid propped open. ') + inside.description;
      $('description').textContent = (inside.label || 'CAD design render') + ' · ' + inside.description;
      $('preview').hidden = true;
      return;
    }
    $('detail-art').src = src(id);
    $('detail-art').alt = item.name + ' closed case. ' + description;
    $('description').textContent = inside?.label ? inside.label + ' · ' + description : description;
    for (const button of $('views').children) button.setAttribute('aria-pressed',String(button.value === id));
    $('preview').hidden = !previews.includes(id) || from === $('enlarge');
  }
  if (item.alternates.length) {
    for (const [id,name] of [[item.id,'Original design'], ...item.alternates]) {
      const b = document.createElement('button');
      b.value = id;
      b.textContent = name;
      b.onclick = () => show(id,id === item.id ? item.palette : name);
      $('views').append(b);
    }
  }
  show(item.id,item.palette);
  // Safari touch activation can leave focus on the previous page link.
  from.focus({preventScroll:true});
  dialog.showModal();
  dialog.scrollTop = 0;
}
$('preview').onclick = () => {
  const id = opened.id;
  if (!previews.includes(id)) return;
  dialog.close();
  choose(id,true);
  $('cases').scrollIntoView({block:'start',behavior:'instant'});
  $(id).focus({preventScroll:true});
};
$('close').onclick = () => dialog.close();
dialog.onclose = () => {
  if (document.activeElement === document.body) opener?.focus({preventScroll:true});
  opened = null;
};
$('look').onclick = () => {
  details(get(packingId),$('look'));
  $('angles').lastElementChild?.click();
};
$('enlarge').onclick = () => details(selected,$('enlarge'));
// Keep the archive off the initial request path until it approaches the viewport.
const near = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const image = entry.target;
    image.src = image.dataset.src;
    near.unobserve(image);
  }
}, {rootMargin:'150px'}) : null;
function populate(items) {
  for (const item of items) {
    const button = document.createElement('button');
    button.type = 'button';
    button.value = item.id;
    button.setAttribute('aria-haspopup','dialog');
    button.innerHTML = `<img loading="lazy" decoding="async" width="1080" height="844" data-src="${src(item.id)}" alt="${item.name} closed case. ${item.palette}">
      <span><strong>${item.name}</strong><small></small></span>`;
    button.onclick = () => details(item,button);
    $('grid').append(button);
    const image = button.querySelector('img');
    if (near) near.observe(image);
    else image.src = image.dataset.src;
  }
  updateCaptions();
}
$('expand').onclick = () => {
  const expand = $('expand').getAttribute('aria-expanded') === 'false';
  $('expand').setAttribute('aria-expanded',String(expand));
  $('expand').textContent = expand ? 'Show fewer' : 'View all ' + archive.length;
  if (expand) {
    populate(archive.slice(order.length));
    $('grid').children[order.length].focus();
  } else {
    while ($('grid').children.length > order.length) {
      const last = $('grid').lastElementChild;
      near?.unobserve(last.querySelector('img'));
      last.remove();
    }
  }
};
restore();
refreshPacking();
populate(archive.slice(0,order.length));
window.addEventListener('popstate',restore);
window.addEventListener('pageshow',refreshPacking);
document.addEventListener('visibilitychange',refreshPacking);
setInterval(refreshPacking,60000);
