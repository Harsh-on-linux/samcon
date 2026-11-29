export const company = {
  name: 'Samcon Industrial Controls Pvt. Ltd.',
  email: 'marketing@samcon.co.in',
  location: 'Asangaon, Maharashtra, India',
  website: 'https://www.samconcontrolpanel.com/',
  contact: 'https://www.samconcontrolpanel.com/contact.php',
  gallery: 'https://www.samconcontrolpanel.com/gallery-control-panels.php',
  projects: 'https://www.samconcontrolpanel.com/projects.php',
};

export const groups = [
  { id: 'power-distribution', name: 'Power distribution', summary: 'Main switchboards, outgoing distribution and power factor correction.' },
  { id: 'motor-control', name: 'Motor control', summary: 'Withdrawable feeders and intelligent motor protection.' },
  { id: 'application-specific', name: 'Application-specific', summary: 'Controls for solar, HVAC, outdoor installations and generators.' },
];

export const products = [
  {
    slug: 'pcc-mcc', group: 'power-distribution', name: 'PCC / MCC',
    title: 'Power and motor control centres',
    summary: 'Compartmentalised switchboards for incoming power, outgoing distribution and motor starters, with top or bottom cable entry.',
    alt: 'Four grey switchgear bays with incoming controls and stacked motor feeder compartments',
    source: 'https://samconcontrolpanel.com/pcc-mcc.php',
    specs: [['Construction', '2 mm CNC-formed steel framework'], ['Enclosure protection', 'IP42 base; IP54 or higher on request'], ['Cable entry', 'Top or bottom'], ['Internal separation', 'Form 1 to Form 4 options'], ['Busbars', 'Copper or aluminium on SMC supports'], ['Finish', '70 micron epoxy powder coating']],
    sections: [
      ['Power and motor feeders', 'Arrange incomers, distribution feeders and motor starters in segregated compartments, with labelled terminals and space for cable termination.'],
      ['Drawings before manufacture', 'The project documentation includes a general arrangement, single-line diagram, bill of materials and control circuits. As-built diagrams follow manufacture and testing.'],
      ['Customer-witnessed checks', 'Published checks include dimensions, material verification, functional operation, insulation resistance and high-voltage testing. Agree the test scope for your assembly.'],
    ],
  },
  {
    slug: 'distribution-boards', group: 'power-distribution', name: 'Distribution Boards',
    title: 'Distribution boards',
    summary: 'Modular cubicle boards for 415 V distribution, with independent feeder compartments and front access for maintenance.',
    alt: 'Compact two-section grey enclosure with a stack of feeder doors and a cable compartment',
    source: 'https://samconcontrolpanel.com/distribution-board.php',
    specs: [['System', '415 V, 3 phase, 4 wire, 50 Hz'], ['Access', 'Front access'], ['Cable entry', 'Top or bottom'], ['Base frame', '75 mm channel'], ['Published panel example', '250 A incomer; outgoing up to 125 A'], ['Example enclosure protection', 'IP55 / IP56']],
    sections: [
      ['Feeder compartments', 'Independent compartments accommodate breakers, switch-fuse units, starters, meters and protection devices. Each feeder ends at its own labelled terminal block.'],
      ['Busbars and access', 'Specify copper or aluminium busbars, cable entry and access requirements around the load schedule. The published 250 A example is one configuration; confirm ratings and enclosure protection for your project.'],
    ],
  },
  {
    slug: 'apfcr-panels', group: 'power-distribution', name: 'APFCR Panels',
    title: 'Automatic power factor correction panels',
    summary: 'Power factor correction using contactor or thyristor switching, with automatic and manual operation.',
    alt: 'Open ventilation cabinet containing two organised rows of cylindrical capacitors',
    source: 'https://samconcontrolpanel.com/apfcr-panel.php',
    specs: [['Switching', 'Contactor-based or thyristor'], ['Operating modes', 'Automatic and manual'], ['Capacitor stages', 'Down to 5 kvar in the published design'], ['Capacitor type', 'Self-healing metallised polypropylene'], ['Cooling', 'Ventilated capacitor banks']],
    sections: [
      ['Match switching to the load', 'Choose between contactor-based and thyristor-switched designs after reviewing load variation and the required correction stages.'],
      ['Capacitor bank construction', 'The published design uses self-healing MPP capacitors with discharge devices and ventilation. Share the load profile and harmonic conditions so the bank and switching arrangement can be specified.'],
    ],
  },
  {
    slug: 'drawout-panels', group: 'motor-control', name: 'Drawout Panels',
    title: 'Drawout panels',
    summary: 'Withdrawable feeders with service, test and isolation positions, interchangeable modules and segregated compartments.',
    alt: 'Two switchgear bays with rows of modular feeder drawers, one partially withdrawn',
    source: 'https://samconcontrolpanel.com/drawout-panels.php',
    specs: [['Published system', '600 V, 50 Hz'], ['Main busbar', 'Up to 3200 A'], ['Short-circuit duty', '50 kA for 1 s; 65 kA option'], ['Enclosure', 'IP52 published design'], ['Module positions', 'Service, test and isolation'], ['Module heights', '225–1500 mm in 75 mm steps']],
    sections: [
      ['Module replacement', 'Same-size modules are interchangeable. Self-aligning power and auxiliary contacts disconnect as the feeder moves between its operating positions.'],
      ['Maintenance access', 'Automatic shutters guard the vertical busbar contacts. The main busbars are accessible from above, while opposing feeder and cable-alley doors provide working space. Confirm the configuration and published ratings for your assembly.'],
    ],
  },
  {
    slug: 'intelligent-motor-control-center', group: 'motor-control', name: 'Intelligent MCC',
    title: 'Intelligent motor control centre',
    summary: 'Motor management combining electronic protection, starter logic, operating data and fault diagnostics.',
    alt: 'Two-bay motor control enclosure with a compact operator display above modular starters',
    source: 'https://samconcontrolpanel.com/intelligent-mcc-panel.php',
    specs: [['Starter logic', 'DOL, star-delta and reversing'], ['Protection', 'Overload, earth fault, phase loss and stall'], ['Diagnostics', 'Motor load, start/stop times and trip data'], ['Parameterisation', 'RS-485 via PC/PG'], ['Communication', 'PROFIBUS DP in the published system']],
    sections: [
      ['Protection and starter logic', 'The published system combines motor protection with built-in DOL, star-delta and reversing logic. Available protection functions also include thermistor input and phase-unbalance monitoring.'],
      ['Operating data and integration', 'Review motor load, fault messages and trip events through the configured control system. Share the motor schedule and communication requirements to confirm the controller and interface for your project.'],
    ],
  },
  {
    slug: 'solar-panels', group: 'application-specific', name: 'Solar Distribution Panels',
    title: 'Solar distribution panels',
    summary: 'ACDB, DCDB and array junction boxes for solar PV distribution, isolation, fusing and surge protection.',
    alt: 'Two compact electrical distribution enclosures with visible breakers in the larger open enclosure',
    source: 'https://samconcontrolpanel.com/solar-panel.php',
    specs: [['Configurations', 'ACDB, DCDB and array junction boxes'], ['DC examples', '500 V and 1000 V variants'], ['AC examples', '230 V single phase / 415 V three phase'], ['Protection options', 'Fuses, breakers, isolators and SPDs'], ['Array junction boxes', 'Published examples combine 4–16 strings']],
    sections: [
      ['AC and DC protection', 'ACDB arrangements include switching, monitoring and energy metering. DCDB arrangements provide isolation and protection between PV circuits and the inverter.'],
      ['String collection', 'Array junction boxes collect PV strings with input protection, output isolation and connector options. Specify the string count, voltage, current and plant layout before choosing a configuration.'],
    ],
  },
  {
    slug: 'ahu-panels', group: 'application-specific', name: 'AHU Panels',
    title: 'Air handling unit control panels',
    summary: 'AHU fan control with fire-system interlocks, mixing-valve supply and building management interfaces.',
    alt: 'Compact wall-mounted steel enclosure with an operator interface and three controls',
    source: 'https://samconcontrolpanel.com/ahu-panel.php',
    specs: [['Fan starters', 'Fuseless Type 2 coordinated'], ['Mixing-valve supply', 'Fuse-protected 24 V'], ['Fire interfaces', 'Damper supply and fire-system interlocks'], ['BMS interface', 'Potential-free contacts'], ['Control options', 'Controller with VFD and sensor inputs']],
    sections: [
      ['Fan and fire-system controls', 'The AHU design combines supply-air fan starters, a 24 V supply for three-way mixing valves, fire-damper supply and fire-system interlocks.'],
      ['BMS and variable-speed options', 'Potential-free contacts support BMS connections and remote operation. An optional controller and VFD arrangement can use temperature, humidity and pressure inputs; confirm the control sequence and required points.'],
    ],
  },
  {
    slug: 'outdoor-panels', group: 'application-specific', name: 'Outdoor Panels',
    title: 'Outdoor control panels',
    summary: 'Enclosed control and distribution assemblies configured for outdoor installations.',
    alt: 'Outdoor electrical cabinet with a broad rain canopy, closed doors and a raised plinth',
    source: 'https://www.samconcontrolpanel.com/outdoor-panel.php',
    specs: [['Application', 'Outdoor installations'], ['Construction', 'Enclosed cabinet'], ['Layout', 'Project-specific compartments'], ['Site inputs', 'Exposure and service access']],
    sections: [
      ['Outdoor installation', 'Share the installation exposure, ambient conditions and electrical layout. Confirm the required enclosure protection and equipment access for the site.'],
      ['Configuration review', 'Samcon publishes outdoor panel examples and describes checks before supply. Confirm dimensions, ingress protection and the electrical configuration against your site requirements.'],
    ],
  },
  {
    slug: 'dg-synchronize-panels', group: 'application-specific', name: 'DG Synchronize Panels',
    title: 'Diesel generator synchronisation panels',
    summary: 'Generator synchronisation, automatic mains failure, parallel operation and load sharing in one control system.',
    alt: 'Two adjoining generator control sections with paired meters and controller modules',
    source: 'https://www.samconcontrolpanel.com/DG-synchronize-panel.php',
    specs: [['Functions', 'Synchronisation and parallel DG operation'], ['Load control', 'Load sharing and load management'], ['Mains failure', 'AMF and automatic DG start/stop'], ['Published controller options', 'DEIF / Woodward'], ['Published PLC options', 'Schneider / Delta']],
    sections: [
      ['Generator and mains control', 'Coordinate synchronisation, parallel running, automatic mains failure and generator start/stop around the required operating sequence.'],
      ['Load management', 'Samcon lists DEIF or Woodward controllers and Schneider or Delta PLCs for its published configurations. Provide generator ratings, the load schedule and desired operating modes to define the final system.'],
    ],
  },
];

export const resources = [
  { section: 'Brochures', title: 'Samcon TTA brochure', line: 'Type-tested assembly brochure', url: 'https://www.sme.in/samconicpl/pdf/Samcon_TTA_Brochure.pdf' },
  { section: 'Brochures', title: 'Samcon L&T Ti brochure', line: 'L&T Ti switchboard brochure', url: 'https://www.sme.in/samconicpl/pdf/Samcon_LT_TI_BROCHURE.pdf' },
  { section: 'Installation', title: 'Panel installation manual', line: 'Installation and handling reference', url: 'https://www.samconcontrolpanel.com/pdf/Installation-Manual-Method.pdf' },
  { section: 'Maintenance', title: 'PCC and MCC maintenance manual', line: 'Manufacturer’s maintenance and inspection reference', url: 'https://www.samconcontrolpanel.com/maintenance-manual.php', format: 'Web reference' },
  { section: 'Technical references', title: 'Cubicle board technical specification', line: 'Construction, busbars, earthing and installation reference', url: 'https://www.samconcontrolpanel.com/Tech.Spec.php', format: 'Web reference' },
  { section: 'Quality and testing', title: 'Quality assurance plan', line: 'Manufacturer’s inspection and quality documentation', url: 'https://www.samconcontrolpanel.com/qap.php', format: 'Web reference' },
  { section: 'Quality and testing', title: 'Testing equipment', line: 'Published electrical and material inspection equipment', url: 'https://www.samconcontrolpanel.com/testing-equip.php', format: 'Web reference' },
];
