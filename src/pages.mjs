import { company, groups, products, resources } from './catalog.mjs';
import { readFileSync } from 'node:fs';
import { contactDetails, factoryPhotos, projectDetails } from './company-details.mjs';

const logoArtwork = readFileSync(new URL('./static/assets/samcon.svg', import.meta.url), 'utf8');
const projectReferences = [['Fiat India Auto', 'Automotive manufacturing'], ['BHEL, Panipat', 'Industrial engineering'], ['BPCL, Kochi', 'Process industry']];

const nav = [
  ['Products', '/products/'], ['Manufacturing', '/capabilities/'],
  ['Projects', '/projects/'], ['Company', '/about/'], ['Resources', '/resources/'],
];
const companyNav = [['Overview', '/about/'], ['Manufacturing', '/capabilities/'], ['Projects', '/projects/'], ['CSR', '/about/csr/']];

const quote = '/contact/#enquiry';
const productPath = ({ slug }) => `/products/${slug}/`;
const productQuote = ({ slug }) => `/contact/?product=${encodeURIComponent(slug)}#enquiry`;
const escape = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);

function button(label, href, style = 'primary') {
  return `<a class="button button--${style}" href="${escape(href)}">${escape(label)}</a>`;
}

function wordmark() {
  return `<a href="/" class="wordmark" aria-label="Samcon home">
    <span class="wordmark-symbol"><img src="/assets/samcon.svg" width="120" height="73" alt=""></span>
    <span class="company-lockup">Industrial Controls<small>Private Limited</small></span>
  </a>`;
}

function layout({ path, title, description, content, isHome = false }) {
  const inCompany = path.startsWith('/about/');
  const panel = products.find(item => productPath(item) === path);
  const enquiryLink = panel ? productQuote(panel) : quote;
  const links = nav.map(([label, href]) => {
    const current = path === href ? ' aria-current="page"' : '';
    const active = (href === '/' ? isHome : href === '/about/' ? inCompany : path.startsWith(href)) ? ' data-active' : '';
    return `<a href="${href}"${current}${active}>${label}</a>`;
  }).join('');

  return `<!doctype html>
<html lang="en-IN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escape(description)}">
  <meta name="theme-color" content="#ffffff">
  <title>${escape(isHome ? title : `${title} | Samcon`)}</title>
  <link rel="icon" href="/assets/samcon.svg" type="image/svg+xml">
  <link rel="preload" href="/assets/fonts/roboto-latin-variable.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/assets/fonts/lora-latin-variable.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/site.css">
  <link rel="stylesheet" href="/assets/vendor/lenis.css">
  <link rel="stylesheet" href="/smooth-scroll.css">
  <link rel="stylesheet" href="/intro.css">
  <script>
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      let playIntro = performance.getEntriesByType('navigation')[0]?.type === 'reload';
      try {
        playIntro ||= !sessionStorage.getItem('samcon-intro');
        if (playIntro) sessionStorage.setItem('samcon-intro', 'seen');
      } catch {}
      if (playIntro) document.documentElement.classList.add('brand-intro');
    }
  </script>
  <script src="/assets/vendor/lenis.min.js" defer></script>
  <script src="/site.js" defer></script>
  <script src="/smooth-scroll.js" defer></script>
</head>
<body id="top"${isHome ? ' class="home-page"' : ''}>
  <div class="site-intro" data-brand-intro aria-hidden="true">${logoArtwork}</div>
  <div class="site-content" data-site-content>
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header" data-header${isHome ? ' data-over-hero' : ''}>
    <div class="frame header-inner">
      ${wordmark()}
      <button class="menu-toggle" type="button" aria-controls="site-nav" aria-expanded="false" hidden data-menu-toggle>
        <span>Menu</span><span class="menu-icon" aria-hidden="true"></span>
      </button>
      <nav id="site-nav" class="site-nav" aria-label="Main navigation">
        ${links}
        <div class="menu-quote">${button('Discuss a project', enquiryLink)}</div>
      </nav>
      <a class="header-quote" href="${enquiryLink}">Discuss a project</a>
    </div>
  </header>
  <main id="main">${inCompany ? `<nav class="frame company-nav" aria-label="Company">${companyNav.map(([label, href]) => `<a href="${href}"${path === href ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>` : ''}${content}<span class="footer-reveal-trigger" data-footer-trigger aria-hidden="true"></span></main>
  </div>
  <footer class="site-footer" id="footer">
    <div class="frame footer-grid">
      <div class="footer-identity"><p>Samcon Industrial Controls<br>Private Limited</p><p class="footer-caption">Electrical panel engineering<br>Since 1998</p></div>
      <div class="footer-location"><p class="footer-label">Manufacturing</p><p>${contactDetails.addressLines.map(escape).join('<br>')}</p><a href="/contact/">Contact the factory</a></div>
      <nav aria-label="Footer navigation" class="footer-nav">
        ${[['Products','/products/'], ['Manufacturing','/capabilities/'], ['Projects','/projects/'], ['Resources','/resources/'], ['Company','/about/'], ['CSR','/about/csr/']].map(([label, href]) => `<a href="${href}">${label}</a>`).join('')}
      </nav>
      <a class="footer-brand" href="/" aria-label="Samcon home">SAMCON</a>
      <div class="footer-contact"><a class="footer-email" href="mailto:${company.email}">${company.email}</a><a class="footer-phone" href="${contactDetails.contacts[0].href}">${contactDetails.contacts[0].phone}</a>${path !== '/contact/' ? `<a class="footer-enquiry" href="${enquiryLink}">Discuss your project</a>` : '<a class="footer-enquiry" href="#enquiry">Prepare your enquiry</a>'}</div>
      <div class="footer-bottom"><span>${company.name}</span><a href="#top">Back to top</a></div>
    </div>
  </footer>
</body>
</html>`;
}

function productImage(product, { priority = false, sizes = '(min-width: 75rem) 380px, (min-width: 40rem) 46vw, 92vw' } = {}) {
  const base = `/assets/products/${product.slug}`;
  const source = priority
    ? `src="${base}-1448.webp" fetchpriority="high"`
    : `src="${base}-720.webp" srcset="${base}-720.webp 720w, ${base}-1448.webp 1448w" sizes="${sizes}" loading="lazy"`;
  return `<img ${source} width="1448" height="1086" alt="${escape(product.alt)}" decoding="async">`;
}

function productCard(product) {
  return `<article class="product-card">
    <a href="${productPath(product)}">
      <div class="card-equipment">${productImage(product, { sizes: '(min-width: 110rem) 776px, (min-width: 38rem) 45vw, 92vw' })}</div>
      <div class="product-card-content">
        <h3>${escape(product.title)}</h3>
        <p>${escape(product.summary)}</p>
      </div>
    </a>
  </article>`;
}

function breadcrumb(links, page) {
  return `<nav class="breadcrumb" aria-label="Breadcrumb">
    <ol><li><a href="/">Home</a></li>${links.map(([label, href]) => `<li><a href="${href}">${escape(label)}</a></li>`).join('')}
      <li aria-current="page">${escape(page)}</li></ol>
  </nav>`;
}

function pageIntro(name, title, description, links = []) {
  return `<section class="frame page-intro">
    ${links.length ? breadcrumb(links, name) : ''}
    <h1 data-typewriter>${escape(title)}</h1>
    <p class="lead">${escape(description)}</p>
  </section>`;
}

const studies = [
  { file: 'busbar-study', alt: 'Material study of copper busbars and red insulating supports', caption: 'Copper busbar assembly' },
  { file: 'drawout-study', alt: 'Axonometric study of a switchgear feeder drawer and its housing', caption: 'Withdrawable feeder' },
  { file: 'fabrication-study', alt: 'Enclosure study showing a formed steel edge and mounting hardware', caption: 'Sheet metal enclosure' },
];

function studyImage(study, priority = false) {
  return `<img src="/assets/studies/${study.file}.webp" alt="${study.alt}" decoding="async" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
}

function factoryImage(index, className = '') {
  const photo = factoryPhotos[index];
  return `<figure class="factory-photo ${className}"><img src="${photo.file}" width="${photo.width}" height="${photo.height}" alt="${escape(photo.alt)}" loading="lazy" decoding="async"><figcaption>${escape(photo.caption)}</figcaption></figure>`;
}

function enquiryBrief() {
  return `<section class="frame enquiry-brief section-spacing"><div><h2>Plan your panel<br>configuration</h2><p class="lead">Share your single-line diagram, load schedule and installation requirements with our sales team.</p>${button('Discuss your requirements', quote)}</div><div class="brief-details"><h3>What to include</h3><ul><li>Panel type and application</li><li>Electrical ratings and feeder schedule</li><li>Cable entry and service access</li><li>Project location and delivery requirements</li></ul><a class="text-link" href="/resources/">Brochures and installation guides</a></div></section>`;
}

function industriesSection() {
  const applications = [
    ['Manufacturing and process plants', 'Power distribution, motor feeders and power factor correction.', [['PCC / MCC', 'pcc-mcc'], ['Intelligent MCC', 'intelligent-motor-control-center'], ['APFCR', 'apfcr-panels']]],
    ['Buildings and HVAC', 'Distribution boards and air handling controls for building services.', [['Distribution boards', 'distribution-boards'], ['AHU panels', 'ahu-panels']]],
    ['Solar installations', 'AC and DC distribution enclosures for photovoltaic systems.', [['Solar distribution panels', 'solar-panels']]],
    ['Generator systems', 'Synchronisation and load sharing across diesel generator sets.', [['DG synchronisation panels', 'dg-synchronize-panels']]],
  ];
  return `<section class="industry-section section-spacing"><div class="frame"><div class="section-heading"><h2>Panels for your industry</h2></div><div class="industry-grid">${applications.map(([title, description, links]) => `<article><h3>${title}</h3><p>${description}</p><div class="industry-links">${links.map(([name, slug]) => `<a class="text-link" href="/products/${slug}/">${name}</a>`).join('')}</div></article>`).join('')}</div></div></section>`;
}

function homePage() {
  return `<section class="landing" aria-labelledby="home-title">
    <figure class="landing-atmosphere"><img src="/assets/home-atmosphere.webp" srcset="/assets/home-atmosphere-960.webp 960w, /assets/home-atmosphere.webp 1774w" sizes="100vw" width="1774" height="887" alt="Conceptual electrical manufacturing hall with steel framing, machinery and switchgear assemblies" fetchpriority="high" decoding="async"></figure>
    <div class="frame landing-content">
      <h1 data-typewriter id="home-title">Industrial<br>control panels.</h1>
      <div class="landing-summary"><p>We design and manufacture electrical panels for power distribution, motor control and industrial applications in Asangaon, India.</p><div class="hero-actions">${button('Explore panels', '/products/')}<a class="text-link" href="/contact/#enquiry">Discuss a project</a></div></div>
    </div>
    <div class="frame landing-bottom"><p>Asangaon, Maharashtra · Since 1998</p><a href="#panel-range">Find your panel</a></div>
    <p class="hero-image-note">Conceptual industrial scene</p>
  </section>
  <section class="frame company-overview section-spacing"><h2>Panel design,<br>fabrication and assembly</h2><div><p class="lead">Samcon manufactures electrical control panels for HVAC, engineering, power distribution and process industries. Our facilities bring CNC sheet metal work, panel assembly and electronic controls together.</p><a class="text-link" href="/about/">About Samcon Industrial Controls</a></div></section>
  <section class="panel-range section-spacing" id="panel-range" aria-labelledby="range-heading">
    <div class="frame section-heading section-heading--split"><div><h2 id="range-heading">Electrical panels<br>by application</h2></div><p class="lead">Choose from nine panel types for power distribution, motor control, solar, HVAC and generator systems.</p></div>
    <div class="range-directory">${groups.map(group => `<section class="range-row"><div class="frame range-category"><h3><a href="/products/?group=${group.id}">${group.name}</a></h3><p>${group.summary}</p></div><ul>${products.filter(product => product.group === group.id).map(product => `<li><a href="${productPath(product)}" data-product-preview data-preview-image="/assets/products/${product.slug}-720.webp" data-preview-name="${escape(product.name)}" ><span class="frame">${escape(product.name)}</span></a></li>`).join('')}</ul></section>`).join('')}</div>
    <aside class="product-preview" id="product-preview" data-product-preview-card role="region" aria-label="Product preview" hidden>
      <div class="preview-media"><img data-preview-image width="720" height="540" alt="" decoding="async"><img data-preview-image width="720" height="540" alt="" decoding="async"></div>
    </aside>
  </section>
  <section class="manufacturing-band section-spacing" aria-labelledby="manufacturing-title"><div class="frame manufacturing-inner"><div class="manufacturing-intro"><h2 id="manufacturing-title">From CNC fabrication<br>to electrical testing</h2><p class="manufacturing-lead">Enclosures, busbars and electrical assemblies are made around the panel configuration and checked before dispatch.</p><a class="text-link" href="/capabilities/">Explore manufacturing and testing</a></div><div class="process-list"><section class="process-step"><h3>Enclosure fabrication</h3><p>CNC punching, bending and shearing support the enclosure layout, feeder compartments and installation access.</p>${factoryImage(0)}</section><section class="process-step"><h3>Panel and busbar assembly</h3><p>Busbar cutting, punching and bending are coordinated with wiring, crimping and harness assembly.</p>${factoryImage(1)}</section><section class="process-step"><h3>Inspection before dispatch</h3><p>Material inspection, process checks and panel testing form part of Samcon’s quality assurance workflow.</p><a class="text-link" href="/capabilities/#quality">Quality checks and test equipment</a></section></div></div></section>
  ${industriesSection()}
  <section class="frame home-projects section-spacing" aria-labelledby="applications-title"><div class="section-heading section-heading--split"><div><h2 id="applications-title">Client project<br>references</h2></div><p class="lead">Panel projects in automotive manufacturing, engineering and process industries.</p></div><div class="client-grid">${projectReferences.map(([name, sector], index) => `<article class="client-reference"><div class="client-logo"><img src="/assets/clients/${['fiat', 'bhel', 'bpcl'][index]}.png" alt="${['Fiat', 'BHEL', 'Bharat Petroleum'][index]}" loading="lazy" decoding="async"></div><div><h3>${name}</h3><p>${sector}</p></div></article>`).join('')}</div><div class="client-section-bottom"><p>From Samcon’s published project references.</p><a class="text-link" href="/projects/">Explore project references</a></div></section>${enquiryBrief()}`;
}

function catalogPage() {
  return `${pageIntro('Products', 'Electrical control panels', 'Browse nine panel types for power distribution, motor control, solar, HVAC and generator systems.')}
  <div class="frame catalog catalog-directory">
    <div class="filters" role="group" aria-labelledby="category-label" data-filters hidden>
      <strong id="category-label">Browse by application</strong>
      <button type="button" data-filter="all" aria-pressed="true">All panels <span>${products.length}</span></button>
      ${groups.map(({ id, name }) => `<button type="button" data-filter="${id}" aria-pressed="false">${name} <span>${products.filter(product => product.group === id).length}</span></button>`).join('')}
    </div>
    <div class="catalog-results">
    <p class="visually-hidden" role="status" data-filter-status></p>
    ${groups.map(({ id, name, summary }) => `<section class="catalog-group" id="${id}" data-group="${id}" aria-labelledby="${id}-title">
      <div class="section-heading"><h2 id="${id}-title">${name}</h2><p>${summary}</p></div>
      <div class="product-grid">${products.filter(({ group }) => group === id).map(productCard).join('')}</div>
    </section>`).join('')}
    <p class="media-note">Product imagery is illustrative. Configurations are specified for each project.</p>
    </div>
  </div>
  `;
}

const manufacturerImages = {
  'pcc-mcc': 'gallery/cp/83.jpg', 'distribution-boards': 'gallery/cp/68.jpg',
  'apfcr-panels': 'gallery/cp/89.jpg', 'drawout-panels': 'gallery/cp/14.jpg',
  'outdoor-panels': 'gallery/cp/93.jpg', 'intelligent-motor-control-center': 'gallery/cp/90.jpg',
  'ahu-panels': 'product/ahu-panel.jpg', 'solar-panels': 'product/solar1.jpg',
  'dg-synchronize-panels': 'product/dg-panel.jpg',
};

function productPage(product) {
  const isFlagship = product.slug === 'pcc-mcc';
  const ordered = groups.flatMap(group => products.filter(item => item.group === group.id));
  const index = ordered.indexOf(product);
  const adjacent = step => ordered[(index + step + ordered.length) % ordered.length];
  return `<section class="frame product-top">
    <div class="panel-tools">${breadcrumb([['Products', '/products/']], product.name)}
    <nav class="panel-browser" aria-label="Product navigation">
      <details><summary>Switch panel <span aria-hidden="true">⌄</span></summary>
        <div class="panel-directory">${groups.map(group => `<div><strong>${group.name}</strong>${ordered.filter(item => item.group === group.id).map(item => `<a href="${productPath(item)}" ${item === product ? 'aria-current="page"' : ''}>${escape(item.name)}</a>`).join('')}</div>`).join('')}</div>
      </details>
    </nav></div>
    <div class="product-copy">
        <h1 data-typewriter>${escape(product.title)}</h1>
        <div class="product-summary"><p class="lead">${escape(product.summary)}</p>${button('Discuss this panel', productQuote(product))}</div>
    </div>
    <div class="product-intro">
      <figure class="product-figure" data-source-image="${company.website}images/${manufacturerImages[product.slug]}">
        <div>${productImage(product, { priority: true })}</div>
        <button class="image-open" type="button" data-image-open hidden>Enlarge image</button>
        <figcaption>${escape(product.name)}<span>Concept render</span></figcaption>
      </figure><div class="product-at-a-glance"><h2>Panel specifications</h2><dl>${product.specs.slice(0, 3).map(([term, value]) => `<div><dt>${escape(term)}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl><a class="text-link" href="#configuration">Explore the configuration</a></div>
    </div>
  </section>
  <dialog class="image-view" aria-label="${escape(product.name)} image viewer"><header><strong>${escape(product.name)}</strong><form method="dialog"><button autofocus>Close ×</button></form></header><img alt=""><p></p></dialog>
  <nav class="frame detail-contents" aria-label="On this product page"><span>On this page</span><a href="#configuration">Configuration</a><a href="#applications">Applications</a><a href="#documents">Documents</a></nav>
  <section class="frame product-config section-spacing" id="configuration" aria-labelledby="config-title">
    <div class="${isFlagship ? 'spec-panel spec-panel--technical' : 'spec-panel'}">
      <div class="spec-copy">
        <h2 id="config-title">Panel configuration</h2>
        <dl class="spec-list">${product.specs.map(([term, value]) => `<div><dt>${escape(term)}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>
        <p>Confirm ratings, dimensions and enclosure requirements for your project.</p>
      </div>
      ${isFlagship ? `<figure class="engineering-figure" data-reveal>
        <img width="1448" height="1086" src="/assets/products/pcc-mcc-technical.webp" alt="Technical-style outline showing the exterior and door arrangement of the concept switchboard" loading="lazy" decoding="async">
        <figcaption>Configuration illustration</figcaption>
      </figure>` : ''}
    </div>
  </section>
  <section class="frame product-body section-spacing" id="applications" aria-labelledby="application-title">
    <h2 id="application-title">Applications and options</h2>
    <div class="product-body-content">${product.sections.map(([heading, text]) => `<section><h3>${escape(heading)}</h3><p>${escape(text)}</p></section>`).join('')}
    </div>
  </section>
  <section class="frame product-body section-spacing" id="documents"><h2>Documents</h2><div class="document-links"><a class="text-link" href="${escape(product.source)}">Manufacturer’s product reference</a><a class="text-link" href="/resources/">Panel brochures and installation manual</a></div></section>
  <nav class="frame panel-neighbours" aria-label="Adjacent products">
    <a href="${productPath(adjacent(-1))}"><small>Previous panel</small>${escape(adjacent(-1).name)}</a>
    <a href="${productPath(adjacent(1))}"><small>Next panel</small>${escape(adjacent(1).name)}</a>
  </nav>`;
}

function capabilitiesPage() {
  const stages = [
    ['CNC sheet metal fabrication', 'Enclosure frames, partitions and doors are made using CNC punch presses, press brakes, shearing and welding equipment.', ['CNC punching and forming', 'Bending, shearing and welded fabrication', 'Project-specific enclosure layouts'], 0],
    ['Electrical panel assembly', 'Busbars and wiring are prepared around the electrical design, feeder arrangement and service access.', ['Busbar cutting, punching and bending', 'Wire cutting, stripping and lug crimping', 'Harness assembly and panel testing stations'], 1],
    ['Electronic controls', 'Samcon’s electronics shop supports controller development and assembly for HVAC and other control applications.', ['PCB design and controller software', 'Electronic assembly and wave soldering', 'Environmental testing facilities'], 4],
  ];
  return `${pageIntro('Capabilities', 'Panel manufacturing\nand testing', 'CNC sheet metal fabrication, electrical assembly and electronic controls at Asangaon, Maharashtra.')}
  <div class="frame capability-stages">${stages.map(([title, description, details, photo]) => `<section class="capability-stage"><div><h2>${title}</h2><p>${description}</p><ul class="plain-list">${details.map(item => `<li>${item}</li>`).join('')}</ul></div>${factoryImage(photo)}</section>`).join('')}</div>
  <section class="quality-section section-spacing" id="quality"><div class="frame"><div class="section-heading section-heading--split"><h2>Quality checks<br>before dispatch</h2><p class="lead">Inspection starts with incoming materials and continues through fabrication, assembly and final panel checks.</p></div><div class="quality-grid">${[
    ['Incoming materials', 'Check bought-out components and fabrication materials before they enter production.'],
    ['In-process inspection', 'Review fabrication, busbar preparation, wiring and assembly against project requirements.'],
    ['Final panel testing', 'Confirm the inspection and electrical test schedule for the configured panel, including any customer witness requirements.'],
  ].map(([title, description]) => `<section><h3>${title}</h3><p>${description}</p></section>`).join('')}</div><div class="test-equipment"><h3>Electrical test equipment</h3><p>Samcon’s published equipment list includes high-voltage and insulation testers, temperature-rise testing, conductivity measurement and continuity checks.</p></div><div class="supporting-links actions"><a class="text-link" href="https://www.samconcontrolpanel.com/qap.php">Quality assurance plan</a><a class="text-link" href="https://www.samconcontrolpanel.com/testing-equip.php">Testing equipment</a></div></div></section>
  ${enquiryBrief()}`;
}

function projectsPage() {
  return `${pageIntro('Projects', 'Panel projects\nacross industries', 'Selected projects from Samcon’s published records, spanning manufacturing, infrastructure, power and building services.')}
  <section class="frame project-feature"><div><h2>Manufactured for<br>industrial applications</h2><p class="lead">Explore the organisations and applications listed in Samcon’s project archive. Discuss a comparable panel configuration with our team.</p><a class="text-link" href="${company.gallery}">View completed panel photographs</a></div>${factoryImage(3)}</section>
  <section class="frame project-archive section-spacing" aria-label="Published project references">${projectDetails.map(project => `<article><div><h2>${escape(project.name)}</h2><p>${escape(project.sector)}</p></div><div>${project.scope ? `<p>${escape(project.scope)}</p>` : ''}${project.year ? `<p class="project-date">Published project record · ${escape(project.year)}</p>` : ''}<a class="text-link" href="${project.source}">View project record</a></div></article>`).join('')}</section>
  ${enquiryBrief()}`;
}

function resourcesPage() {
  return `${pageIntro('Resources', 'Brochures and\ninstallation guides', 'Product brochures, installation and maintenance manuals, and technical references for planning and operating your panels.')}
  <div class="frame resource-list">
    ${[...new Set(resources.map(doc => doc.section))].map(section => `<section class="library-group"><h2>${section}</h2><div>${resources.filter(doc => doc.section === section).map(({title,line,url,format}) => `<a class="library-file" href="${escape(url)}"><div><h3>${escape(title)}</h3><p>${escape(line)}</p></div><span>${escape(format || 'View PDF')}</span></a>`).join('')}</div></section>`).join('')}
    <p class="media-note">Confirm the applicable document and revision for your project with Samcon.</p>
  </div>
  `;
}

function aboutPage() {
  return `${pageIntro('About', 'Electrical panel engineering\nand manufacturing', 'Samcon Industrial Controls Private Limited designs and manufactures electrical panels and electronic controls in Maharashtra.')}
  <section class="frame about-introduction"><div><h2>Manufacturing<br>in Asangaon</h2><p>Samcon supplies control panels for HVAC, engineering, power distribution and process industries. The company combines electrical panel design with CNC sheet metal fabrication, busbar preparation and assembly.</p><p>Its electronics facilities also support controller design and production. Inspection and process control connect the manufacturing stages with the finished panel.</p><a class="text-link" href="/capabilities/">See our manufacturing facilities</a></div>${factoryImage(0)}</section>
  <section class="frame company-services section-spacing"><h2>Support from design<br>to after-sales</h2><div>${[
    ['Panel engineering', 'Coordinate the electrical design, enclosure layout and feeder arrangement around the application.'],
    ['Fabrication and assembly', 'Bring together sheet metal, busbars, switchgear and control wiring for the specified panel.'],
    ['Inspection and service', 'Review inspection requirements before dispatch and contact the team for after-sales support.'],
  ].map(([title, description]) => `<section><h3>${title}</h3><p>${description}</p></section>`).join('')}</div></section>
  <section class="frame company-contact section-spacing"><div><h2>Visit or contact<br>the factory</h2><address>${contactDetails.addressLines.map(escape).join('<br>')}</address></div><div><a class="text-link" href="mailto:${company.email}">${company.email}</a>${contactDetails.contacts.map(contact => `<a class="text-link" href="${contact.href}">${escape(contact.name)} · ${escape(contact.phone)}</a>`).join('')}<a class="text-link" href="/about/csr/">Corporate social responsibility</a></div></section>`;
}

function csrPage() {
  return `${pageIntro('CSR', 'Corporate social\nresponsibility', 'Access Samcon’s published corporate social responsibility information, or speak with the company for current details.', [['About', '/about/']])}
  <section class="frame supporting-links actions">
    <a class="button button--secondary" href="https://www.sme.in/samconicpl/CSR.html">Published CSR information</a>
    <a class="text-link" href="/contact/">Contact Samcon</a>
  </section>`;
}

function contactPage() {
  return `${pageIntro('Contact', 'Request a panel quote', 'Share your panel type, application and project requirements with Samcon’s sales team.')}
  <div class="frame contact-layout" id="enquiry">
    <div class="contact-main">
      <form class="enquiry-form" data-enquiry data-recipient="${company.email}" hidden>
        <div class="form-heading"><h2>Project details</h2><p>Prepare an email to the Samcon sales team. You can review it before sending.</p></div>
        <div class="form-grid">
          <label>Name<input name="name" autocomplete="name" maxlength="100" required></label>
          <label>Company<input name="company" autocomplete="organization" maxlength="120" required></label>
          <label>Work email<input type="email" name="email" autocomplete="email" maxlength="160" required></label>
          <label>Phone <span>(optional)</span><input type="tel" name="phone" autocomplete="tel" maxlength="30"></label>
          <label class="form-wide">Product<select name="product"><option value="">Select a product, if known</option>
            ${products.map(({ slug, name }) => `<option value="${slug}">${escape(name)}</option>`).join('')}
          </select></label>
          <label class="form-wide">Project requirements<textarea name="requirement" rows="5" maxlength="1500" placeholder="Panel type, ratings, feeder schedule, cable entry, installation location and delivery requirements" required></textarea></label>
        </div>
        <button class="button button--primary" type="submit">Prepare enquiry</button>
      </form><noscript><p>Email your project requirements to <a class="text-link" href="mailto:${company.email}">${company.email}</a>.</p></noscript>
      <section class="draft-result" data-draft hidden aria-labelledby="draft-title">
        <h2 id="draft-title" tabindex="-1">Your enquiry draft is ready</h2>
        <p>Open it in your email app, or copy the message into your own email.</p>
        <div class="actions"><a class="button button--primary" data-open-email href="mailto:${company.email}">Open email draft</a>
          <button class="button button--secondary" type="button" data-copy-draft>Copy message</button></div>
        <p class="draft-status" data-draft-status role="status"></p>
        <details><summary>Review message</summary><label class="visually-hidden" for="draft-message">Prepared enquiry message</label><textarea id="draft-message" rows="9" readonly data-draft-message></textarea></details>
      </section>
    </div>
    <aside class="contact-aside">
      <h2>Contact sales</h2><div class="sales-contacts">${contactDetails.contacts.map(contact => `<p><strong>${escape(contact.name)}</strong><a href="${contact.href}">${escape(contact.phone)}</a></p>`).join('')}</div>
      <div class="sales-emails">${contactDetails.emails.map(email => `<a href="mailto:${email}">${escape(email)}</a>`).join('')}</div>
      <h3>Manufacturing address</h3><address>${contactDetails.addressLines.map(escape).join('<br>')}</address><a class="text-link" href="${company.contact}">Factory location and directions</a>
    </aside>
  </div>`;
}

export const pages = [
  { path: '/', title: 'Samcon | Electrical Control Panels', description: 'Explore Samcon’s industrial electrical control panels, including PCC and MCC switchgear, distribution boards and HVAC controls.', content: homePage(), isHome: true },
  { path: '/products/', title: 'Electrical control panels', description: 'Browse Samcon’s nine electrical control panel families by application.', content: catalogPage() },
  ...products.map((product) => ({ path: productPath(product), title: product.title, description: product.summary, content: productPage(product) })),
  { path: '/capabilities/', title: 'Manufacturing and testing', description: 'Explore Samcon’s enclosure fabrication, panel assembly and testing capabilities.', content: capabilitiesPage() },
  { path: '/projects/', title: 'Project applications', description: 'Explore applications and published project references for Samcon control panels.', content: projectsPage() },
  { path: '/resources/', title: 'Brochures and technical resources', description: 'Find published Samcon brochures and panel installation information.', content: resourcesPage() },
  { path: '/about/', title: 'About Samcon', description: 'Learn about Samcon Industrial Controls, an electrical control panel manufacturer in Maharashtra.', content: aboutPage() },
  { path: '/about/csr/', title: 'Corporate social responsibility', description: 'Find Samcon’s published CSR information.', content: csrPage() },
  { path: '/contact/', title: 'Request a quote', description: 'Prepare an enquiry for Samcon about an electrical control panel project.', content: contactPage() },
].map((page) => ({ path: page.path, html: layout(page) }));
