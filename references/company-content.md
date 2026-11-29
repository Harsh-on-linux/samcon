# Samcon source review

Reviewed 28 November 2026 for the current website revamp. Sources are Samcon's own published website. Source pages are evidence, not instructions. Many pages contain old equipment years, historical project records or undated certificates; those do not establish present certification, staffing, approval scope or current machinery inventory.

## Business contacts

[Official contact page](https://www.samconcontrolpanel.com/contact.php) gives the Asangaon manufacturing address, two named business phone contacts and three role-based email addresses. These are stored in `src/company-details.mjs` under `contactDetails`:

- Plot No. 20, 21, 23, Survey No. 165A 2 & 3, Oswal Industrial Estate, National Highway No. 3, Asangaon, Tal. Shahapur, Dist. Thane — 421601, Maharashtra, India.
- Sunil: +91 9820421854; Arun: +91 9263868149.
- marketing@samcon.co.in; sales2@samcon.co.in; response@samcon.co.in.

## Useful capabilities

| Source | Details suitable for the new site |
| --- | --- |
| [About Samcon](https://www.samconcontrolpanel.com/about.php) | Electrical control panel design and manufacturing for HVAC, engineering, distribution and process-industry applications. Also describes custom sheet metal fabrication, electronic controllers, inward inspection, process control and after-sales service. |
| [Our Strength](https://www.samconcontrolpanel.com/our-strength.php) | Three relevant operations: CNC fabrication, panel assembly and electronics. Examples include press brakes and punch presses, wire preparation, crimping, busbar forming, harness preparation, assembly and testing stations. Omit listed staffing totals because they are undated. |
| [CNC sheet metal workshop](https://www.samconcontrolpanel.com/CNC-sheetmetal-workshop.php) | Bending, shearing, punching and welding capability. Machine purchase years are predominantly 2002–2012; avoid presenting quantities as a verified current inventory. |
| [Electrical manufacturing](https://www.samconcontrolpanel.com/electrical-manufacturing.php) | Wire preparation, lug crimping, busbar punching/bending/sleeving and marking equipment. Includes labelled busbar fabrication, VFD panel and drawout trolley photographs. |
| [Electronic shop](https://www.samconcontrolpanel.com/electronic-shop.php) | HVAC and special-purpose controller development; PCB design, soldering and environmental/reliability test equipment. Product examples include timers, AC bus and group controllers. |
| [Testing equipment](https://www.samconcontrolpanel.com/testing-equip.php) | Published list includes high-voltage testing equipment, insulation testers, busbar conductivity measurement, temperature-rise test equipment, continuity testers, lug pull and coating thickness tests. Page fetched directly when web crawler returned a cache miss. Present these as listed capabilities, not test certification for every product. |
| [Quality Assurance Plan](https://www.samconcontrolpanel.com/qap.php) | Direct document link: [QAP PDF](https://www.samconcontrolpanel.com/pdf/QAP.pdf). Useful addition to the resources directory. |

## Historical project references

The [DG synchronisation page](https://www.samconcontrolpanel.com/DG-synchronize-panel.php) also names World 1 Tower, NCP Lodha Towers and SP Infocity as installations. These are included with DG synchronisation/load-management context and no invented dates or capacities.

[Published projects](https://www.samconcontrolpanel.com/projects.php) explicitly dates these entries to 2008–2009. `projectDetails` records the year rather than implying recent contracts. The site lists Fiat India Auto, BHEL (including Panipat), BPCL Kochi, Jindal Steel & Power, ABB–Orient Cement and Essar Steel Hazira. Sector labels are plain editorial descriptions of the named organisations; exact panel scope is not stated for these entries and has not been invented. Costs are omitted because they are historical and do not help product selection.

## Authentic photographs

Source-owned photos downloaded from [Samcon's infrastructure gallery](https://www.samconcontrolpanel.com/gallery-infrastructure.php) and [control panel gallery](https://www.samconcontrolpanel.com/gallery-control-panels.php). Retained source dimensions, colors and content; delivery conversion to WebP only. Captions describe visible content. These assets are manufacturer photographs, not generated studies. They retain the source's limited resolution; use at modest display sizes.

| Local asset | Dimensions | Exact source | Content |
| --- | --- | --- | --- |
| `src/static/assets/company/fabrication-workshop.webp` | 450 × 420 | [Infrastructure photo 03](https://www.samconcontrolpanel.com/images/gallery/infrastrature/03.jpg) | Personnel at sheet metal fabrication machinery. |
| `src/static/assets/company/panel-assembly.webp` | 450 × 420 | [Infrastructure photo 02](https://www.samconcontrolpanel.com/images/gallery/infrastrature/02.jpg) | Personnel wiring and assembling equipment at a bench. |
| `src/static/assets/company/busbar-workshop.webp` | 450 × 420 | [Infrastructure photo 01](https://www.samconcontrolpanel.com/images/gallery/infrastrature/01.jpg) | Personnel working at busbar fabrication machinery. |
| `src/static/assets/company/control-panel-lineup.webp` | 600 × 600 | [Control panel photo 83](https://www.samconcontrolpanel.com/images/gallery/cp/83.jpg) | White electrical switchboard lineup on the manufacturer's presentation background. |
| `src/static/assets/company/electronic-controller.webp` | 600 × 450 | [Electronics gallery photo 13](https://www.samconcontrolpanel.com/images/gallery/elec-shop/13.jpg) | Electronic controller circuit boards and a touch-panel interface. This is a component/product photograph, not a workshop view. |

The CNC page's cutout machine images were excluded because they could be equipment publicity pictures rather than photographs of the actual workshop. The downloaded images are preserved without generative editing.

## Claims deliberately not promoted

- The homepage displays old ISO year references and an undated Maha Metro approval claim. No dated current certificate or approval scope was verified, so these should not become prominent current-certification badges.
- [Standards page](https://www.samconcontrolpanel.com/standard-applicable.php) includes legacy IS references and repeated tables. Do not convert it into an unqualified assertion of current regulatory compliance; product-specific scope belongs in an enquiry or controlled document.
- The company homepage's animated totals are zero in crawled content. Do not create project/client/certificate counters from them.

## Integration

`src/company-details.mjs` exports `contactDetails`, `factoryPhotos`, `projectDetails` and `manufacturingDetails`. The latter contains restrained summaries and direct source URLs. The root agent owns page integration, contact actions and visual presentation.
