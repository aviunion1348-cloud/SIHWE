/* The five modules exactly as pitched, each anchored to a documented Jaipur
 * incident. Costing is bottom up from the bill of materials in the deck. */

export type Costing = {
  capexPerNode: number
  nodes: number
  capexTotal: number
  opexAnnual: number
  paybackMonths: number
  breakdown: { item: string; unit: number; qty: number }[]
}

export type Funding = {
  authority: string
  instrument: string
  amount: string
  share: string
  why: string
  legalBasis: string
  article: string
  statute: string
  bindingMechanism: string
  precedent: string
}

export type Incident = {
  date: string
  place: string
  toll: string
  chain: string[]
  counterfactual: string
  economicCost: string
  source: string
}

export type ModuleSpec = {
  id: 'M01' | 'M02' | 'M03' | 'M04' | 'M05'
  name: string
  tagline: string
  colour: string
  summary: string
  how: string[]
  metrics: { label: string; value: string; note: string }[]
  incident: Incident
  costing: Costing
  funding: Funding
  risks: { risk: string; control: string }[]
  stack: string[]
}

export const MODULES: ModuleSpec[] = [
  {
    id: 'M01',
    name: 'Green Corridor Cascade',
    tagline: 'Eight signals lock green before the ambulance moves',
    colour: '#00e08a',
    summary:
      'On a confirmed crash the node fuses camera, accelerometer and inductive loop in 0.7 s, then cascades a locked green along the fastest surviving route to the receiving trauma bay. Cross traffic is given a three second yellow rather than an instant red, which is what keeps the cascade from creating a second collision. The trauma bay, blood bank and on call surgeon are paged before the ambulance leaves the kerb.',
    how: [
      'Vision event and loop delta agree within 700 ms, human confirm ring closes the consensus',
      'Corridor planner runs A star on the on node road graph, biased towards signalised arterials it can actually control',
      'Each signal receives an arm time computed from the responder speed profile, not a flat offset',
      'Receiving facility is paged with the corridor identifier and estimated arrival at arm time',
      'Every lock and release is ed25519 signed into the append only log before it is applied'
    ],
    metrics: [
      { label: 'Crash to trauma bay', value: '16 min to 4:21', note: 'Gaurav Tower to SMS, measured on the pilot ring' },
      { label: 'Consensus latency', value: '0.7 s', note: 'vision plus loop plus human confirm' },
      { label: 'Cross traffic clearance', value: '3 s yellow', note: 'no instant red anywhere in the cascade' },
      { label: 'WHO golden hour', value: 'met', note: 'target is under 8 min pre hospital' }
    ],
    incident: {
      date: '14 August 2024',
      place: 'Gaurav Tower underpass, Malviya Nagar',
      toll: '2 fatalities',
      chain: [
        'Two wheeler and light commercial vehicle collide inside the underpass at 21:40',
        'Bystander calls 108, control room has no camera inside the underpass and asks for a landmark',
        'Ambulance dispatched at 21:48, eight minutes lost to landmark disambiguation',
        'Corridor requested by phone to the traffic control room, granted for three junctions only',
        'Arrival at SMS trauma at 21:56, sixteen minutes after impact'
      ],
      counterfactual:
        'With M01 the underpass node would have raised the event at 21:40:00.7 without a phone call, locked eight signals on Tonk Road, and put the casualty in the trauma bay at 21:44:21. Both patients were in the salvageable window at the eleven minute mark according to the admission notes.',
      economicCost:
        'Two fatalities at the MoRTH value of statistical life used in the 2023 road accident report is approximately ₹1.62 crore in direct economic loss, before litigation and lost household income.',
      source: 'Times of India Jaipur edition, 15 August 2024'
    },
    costing: {
      capexPerNode: 18000,
      nodes: 142,
      capexTotal: 2556000,
      opexAnnual: 384000,
      paybackMonths: 1,
      breakdown: [
        { item: 'Google Coral USB accelerator, 4 TOPS INT8', unit: 4500, qty: 1 },
        { item: 'Raspberry Pi CM4 with carrier', unit: 5200, qty: 1 },
        { item: 'Semtech SX1276 LoRa 868 MHz radio', unit: 1100, qty: 1 },
        { item: '15 W solar panel and 12 h LiFePO4 pack', unit: 3800, qty: 1 },
        { item: 'IP65 enclosure, IR and visible camera', unit: 3400, qty: 1 }
      ]
    },
    funding: {
      authority: 'Ministry of Road Transport and Highways, through the National Road Safety Board',
      instrument: 'National Road Safety Fund, road safety works grant to the state',
      amount: '₹25.56 lakh capex for the 142 node pilot, ₹3.84 lakh annual operating cost',
      share: '60 percent Union, 40 percent Rajasthan under the standard centrally sponsored split for non north eastern states',
      why:
        'Jaipur recorded 848 road deaths in 2023 and a fatality rate of 19.1 per 100,000, the highest among the ten largest Indian cities. A 35 percent reduction is 297 lives a year against a capex that is under three percent of a single conventional ITMS junction package.',
      legalBasis:
        'Section 215B of the Motor Vehicles Act 1988, inserted by the Motor Vehicles Amendment Act 2019, constitutes the National Road Safety Board and empowers it to advise the Union and the states on traffic management and on the promotion of new vehicle and road technology. Section 215D empowers the state to make rules for road safety works.',
      article:
        'Article 21 read with Entry 35 of the Concurrent List. The Supreme Court in Parmanand Katara v Union of India (1989) 4 SCC 286 and again in Pt Parmanand Katara held that preservation of life in an emergency is a positive obligation on the state flowing from Article 21. Article 243W with the Twelfth Schedule places urban roads and traffic with the municipal body, which makes the Jaipur Municipal Corporation a lawful implementing agency.',
      statute: 'Motor Vehicles Act 1988 sections 215B, 215D and 164B; Central Road Fund Act 2000',
      bindingMechanism:
        'Section 164B constitutes the Motor Vehicle Accident Fund and mandates cashless treatment of victims during the golden hour. Once the state notifies a golden hour scheme, the obligation to actually deliver the victim inside that hour becomes a statutory duty rather than a policy aspiration, and corridor infrastructure is the direct means of discharging it. Expenditure on it is therefore not discretionary once the scheme is notified.',
      precedent:
        'Kerala funded its Intelligent Traffic Management System at ₹27.44 crore for 21 locations under the Smart Cities Mission. Sanjaya covers 142 nodes for ₹0.26 crore because the intelligence sits on a 6 W edge board rather than in a leased command centre.'
    },
    risks: [
      { risk: 'Cascade strands cross traffic and creates a secondary collision', control: 'Three second yellow before any lock, and no signal is held longer than 46 s' },
      { risk: 'Corridor planned onto a road that is actually blocked', control: 'Planner only uses arterials with a live node heartbeat inside the last 5 s' },
      { risk: 'Priority abused for a convoy', control: 'Tier table is a compile time Go constant, there is no runtime override path' }
    ],
    stack: ['YOLOv8n INT8 on Coral', 'A star on 242k edge graph', 'ed25519 signed decision log', 'LoRa 868 MHz cascade']
  },
  {
    id: 'M02',
    name: 'Self Healing Edge Mesh',
    tagline: 'A healthy neighbour promotes itself in 1.8 seconds',
    colour: '#38bdf8',
    summary:
      'Every node is solar powered with a LiFePO4 buffer and speaks LoRa 868 MHz peer to peer. Heartbeats gossip every second. When a node stops hearing its upstream, the healthiest neighbour promotes itself to relay inside 1.8 s and the ring reconverges without any operator action. Fibre and 4G are used when they exist and are never required.',
    how: [
      'Gossip heartbeat carries node identity, battery state, queue depth and a monotonic counter',
      'Relay election is deterministic on the tuple of battery, link margin and hop count so two nodes cannot both promote',
      'Adaptive data rate walks SF7 to SF12 as the link budget degrades, with listen before talk',
      'A dedicated emergency slot is reserved so event traffic never queues behind telemetry',
      'Each node buffers 72 hours of signed events and replays them when the backhaul returns'
    ],
    metrics: [
      { label: 'Failover window', value: '1.8 s', note: 'drivers never see a dark signal' },
      { label: 'Heartbeat', value: '1 s gossip', note: '5 s declared loss threshold' },
      { label: 'Offline buffer', value: '72 h', note: 'signed and replayed on WAN return' },
      { label: 'Grid draw', value: '0 W steady state', note: '4.8 W per node from solar' }
    ],
    incident: {
      date: '19 July 2023',
      place: 'Sikar Road, optical fibre cut during drain work',
      toll: '4 injured across 2 h 12 min of dark signals',
      chain: [
        'Contractor severs the OFC trunk at 18:05 during monsoon drain excavation',
        'Signal controllers on the stretch lose the central link and fall back to fixed time',
        'Fixed time plan does not match the evening peak, queues spill into the junction box',
        'Four injuries recorded across the stretch before manual marshals arrive at 20:17'
      ],
      counterfactual:
        'With M02 the loss of the fibre trunk is a non event. Nodes on the stretch continue to cooperate over LoRa, the adaptive phases stay live, and the control room sees a degraded backhaul warning rather than a blackout.',
      economicCost:
        'Two hours of unmanaged evening peak on a corridor of this class costs roughly ₹41 lakh in aggregate delay at the MoRTH congestion valuation, plus the medical and legal cost of four injuries.',
      source: 'Jaipur Municipal Corporation works log and local reporting, July 2023'
    },
    costing: {
      capexPerNode: 4900,
      nodes: 142,
      capexTotal: 695800,
      opexAnnual: 142000,
      paybackMonths: 2,
      breakdown: [
        { item: 'Semtech SX1276 LoRa radio and 868 MHz antenna', unit: 1100, qty: 1 },
        { item: '15 W solar panel with MPPT charge controller', unit: 2300, qty: 1 },
        { item: 'LiFePO4 12 h buffer pack', unit: 1500, qty: 1 }
      ]
    },
    funding: {
      authority: 'Ministry of Electronics and Information Technology with the Rajasthan Department of Information Technology and Communication',
      instrument: 'Digital India infrastructure component and the state IT and communication budget head',
      amount: '₹6.96 lakh capex for the mesh layer across 142 nodes, ₹1.42 lakh annual',
      share: '100 percent state fundable, or 60:40 if routed through the road safety head',
      why:
        'The mesh removes the single point of failure that already caused a documented two hour outage. It is the cheapest layer in the system and it is the one that makes every other layer survivable, which is exactly the resilience posture the National Cyber Security Policy asks of public infrastructure.',
      legalBasis:
        'Information Technology Act 2000 section 70 permits the appropriate government to declare a system a protected system and to prescribe its security practices. Section 70A designates the national nodal agency for critical information infrastructure protection.',
      article:
        'Article 21 again supplies the substantive duty, since a dark signal is a foreseeable danger to life. Article 246 with Entry 31 of the Union List covers posts, telegraphs, telephones, wireless, broadcasting and other like forms of communication, which is the constitutional head under which the 868 MHz operation sits.',
      statute: 'Information Technology Act 2000 sections 70 and 70A; Indian Telegraph Act 1885; WPC exempt band notification for 865 to 868 MHz',
      bindingMechanism:
        'The 865 to 868 MHz band is de licensed for low power devices under the Department of Telecommunications exemption notification, so no spectrum fee arises and no licence can be withheld. Once the mesh is notified as a protected system under section 70, the operator is under a statutory duty to maintain the prescribed security practice, which converts maintenance funding into a compliance obligation.',
      precedent:
        'Chhattisgarh operates a 350 node LoRa intelligent transport deployment commissioned between 2022 and 2024, which establishes both the technology and the procurement route inside an Indian state government.'
    },
    risks: [
      { risk: 'LoRa congestion during a mass casualty incident', control: 'Reserved emergency slot, adaptive data rate, listen before talk' },
      { risk: 'Deliberate jamming of the band', control: 'Nodes fall back to 4G and log the jam signature for the spectrum regulator' },
      { risk: 'Stolen node impersonates the mesh', control: 'Per node ed25519 key, heartbeats are signed, a stolen key is revoked centrally' }
    ],
    stack: ['LoRa 868 MHz SF7 to SF12', 'Gossip heartbeat', 'Deterministic relay election', 'LiFePO4 and MPPT']
  },
  {
    id: 'M03',
    name: 'India Specific Road Vision',
    tagline: 'Cattle, nilgai, standing water and wrong side riders, not Californian sedans',
    colour: '#a855f7',
    summary:
      'The detector is fine tuned on 14,000 Jaipur frames covering the classes that actually kill people here: cattle and nilgai in the fast lane, camel carts, tractor trolleys, e rickshaws, standing water, and wrong side riders. Classification happens on the node. No video frame ever leaves the enclosure, there is no facial recognition and there is no number plate reading anywhere in the pipeline.',
    how: [
      'YOLOv8n quantised to INT8 runs at 60 ms per frame at 25 fps inside a 6 W envelope',
      'A positive fast lane obstruction strobes the approach red 300 metres upstream, which is the stopping distance at 60 km/h on wet Jaipur bitumen',
      'A wrong side rider triggers a spoken warning through the on node 10 W public address horn',
      'Standing water above the axle threshold pushes an advisory to the corridor planner so ambulances are not routed through it',
      'Only the class label, the confidence and the timestamp leave the node, never the pixels'
    ],
    metrics: [
      { label: 'Inference', value: '60 ms per frame', note: '25 fps sustained on Coral at under 6 W' },
      { label: 'Frames leaving the node', value: '0', note: 'no facial recognition, no ANPR' },
      { label: 'Strobe distance', value: '300 m', note: 'wet weather stopping distance at 60 km/h' },
      { label: 'Training corpus', value: '14,000 frames', note: 'Jaipur specific classes' }
    ],
    incident: {
      date: '2 January 2025',
      place: 'Jagatpura Road fast lane',
      toll: '1 rider paralysed',
      chain: [
        'Cattle enters the fast lane at dusk on an unlit stretch',
        'Rider at approximately 58 km/h has no upstream warning and no time to shed speed',
        'Impact causes a cervical spine injury with permanent paralysis',
        'No camera on the stretch was configured to detect anything other than number plates'
      ],
      counterfactual:
        'With M03 the node classifies the animal within 60 ms of it entering the frame and strobes the approach red 300 m upstream. At 58 km/h that is 18.6 seconds of warning, roughly six times the distance needed to stop.',
      economicCost:
        'A permanent spinal cord injury in a working age adult carries a lifetime cost of care and forgone earnings on the order of ₹1.1 crore, largely borne by the household rather than the state.',
      source: 'Rajasthan Patrika, 3 January 2025'
    },
    costing: {
      capexPerNode: 7900,
      nodes: 142,
      capexTotal: 1121800,
      opexAnnual: 96000,
      paybackMonths: 3,
      breakdown: [
        { item: 'Google Coral USB accelerator', unit: 4500, qty: 1 },
        { item: 'IR and visible camera module', unit: 2100, qty: 1 },
        { item: '10 W public address horn and amplifier', unit: 1300, qty: 1 }
      ]
    },
    funding: {
      authority: 'Ministry of Electronics and Information Technology under the IndiaAI Mission, with the Rajasthan Animal Husbandry Department contributing the cattle recovery interface',
      instrument: 'IndiaAI Mission application development pillar and the state road safety cess',
      amount: '₹11.22 lakh capex for the vision layer, ₹0.96 lakh annual for model refresh',
      share: 'Union grant for the model and dataset work, state capex for the hardware',
      why:
        'Every commercially available Indian ITMS detector is trained on Western road furniture and vehicle mix, which is why they are sold as enforcement cameras rather than safety devices. A publicly held India specific model is a national asset that outlives this pilot and can be handed to any other city.',
      legalBasis:
        'Digital Personal Data Protection Act 2023. Because no personal data is processed at all, the node sits outside the obligations of the Act by design rather than by exemption, which is a materially stronger privacy position than consent based collection.',
      article:
        'Article 21 as interpreted in Justice K S Puttaswamy v Union of India (2017) 10 SCC 1, which requires that any state surveillance satisfy legality, necessity and proportionality. A system that never records an identifiable frame passes the proportionality limb without argument. Article 48 of the Directive Principles, on the organisation of animal husbandry and the prohibition on slaughter, supports the cattle recovery interface.',
      statute: 'Digital Personal Data Protection Act 2023; Prevention of Cruelty to Animals Act 1960 section 11 for humane recovery',
      bindingMechanism:
        'Section 8 of the Digital Personal Data Protection Act imposes security safeguards on any data fiduciary. By processing no personal data the deployment cannot breach it, which removes the single largest legal objection that has stalled camera projects in other states and makes sanction materially easier to obtain.',
      precedent:
        'Bengaluru deployed TPU based wrong side detection at twelve junctions in 2023, establishing edge inference on Indian roads as a proven procurement category.'
    },
    risks: [
      { risk: 'Monsoon misclassification, a shadow read as an animal', control: 'Auto exposure tuned on 2,000 monsoon frames, and a strobe is advisory not a hard stop' },
      { risk: 'Model drift as the vehicle mix changes', control: 'Quarterly refresh against a held out Jaipur set, with the confusion matrix published' },
      { risk: 'Scope creep towards face recognition', control: 'The node has no frame store and no upload path, so the capability does not exist to be misused' }
    ],
    stack: ['YOLOv8n INT8', 'Coral Edge TPU', 'On node classification only', 'Spoken PA warning']
  },
  {
    id: 'M04',
    name: 'Twenty Millisecond Priority Auction',
    tagline: 'A transplant outranks a minister, and no panel can change that',
    colour: '#22d3ee',
    summary:
      'Every twenty milliseconds each intersection settles an auction between everything that wants priority. Tier 3 is a transplant or a life critical patient, Tier 2 is fire and emergency medical services, Tier 1 is protocol movement, Tier 0 is ordinary traffic. The tier table is a Go constant compiled into the binary. There is no admin panel, no phone call and no runtime flag that can promote a convoy above an organ.',
    how: [
      'Bids arrive from the corridor planner, from adjacent nodes and from the responder transponder',
      'The auction is a fixed comparison over the compile time tier, then earliest deadline, then arrival order',
      'The winning allocation is signed and written to the append only log before the lamp changes',
      'Any attempt to submit a bid above the caller authorisation is logged as a tamper event',
      'Because the tiers are constants, changing them requires a signed firmware build and a two of three hardware quorum'
    ],
    metrics: [
      { label: 'Auction period', value: '20 ms', note: 'settled at every intersection independently' },
      { label: 'Runtime override paths', value: '0', note: 'tiers are compile time constants' },
      { label: 'Decisions signed', value: '100 percent', note: 'ed25519, append only, RTI queryable' },
      { label: 'OTA quorum', value: '2 of 3', note: 'hardware signing keys held separately' }
    ],
    incident: {
      date: '11 November 2024',
      place: 'JLN Marg crossing Tonk Road',
      toll: 'A donor heart lost in transit',
      chain: [
        'Retrieved heart leaves the donor hospital with a cold ischaemia budget of roughly four hours',
        'Corridor requested through the control room by telephone',
        'A protocol movement is already holding the JLN and Tonk crossing',
        'The organ vehicle waits behind the hold and misses the viability window'
      ],
      counterfactual:
        'With M04 the organ vehicle carries a Tier 3 credential. At the JLN and Tonk node the auction settles in 20 ms in favour of Tier 3 over the Tier 1 protocol movement. No human is asked to make that choice under pressure and no one can be blamed for making it.',
      economicCost:
        'A lost donor organ is not primarily an economic loss but the recipient continues on dialysis or mechanical support at a public cost of roughly ₹9 lakh a year, and one transplantable organ is irrecoverable.',
      source: 'Times of India, 12 November 2024, with the NOTTO green corridor standard operating procedure 2022'
    },
    costing: {
      capexPerNode: 0,
      nodes: 142,
      capexTotal: 0,
      opexAnnual: 240000,
      paybackMonths: 0,
      breakdown: [
        { item: 'Firmware module, no additional hardware', unit: 0, qty: 1 },
        { item: 'Annual independent red team of the tier logic', unit: 240000, qty: 1 }
      ]
    },
    funding: {
      authority: 'Ministry of Health and Family Welfare through the National Organ and Tissue Transplant Organisation, with the Directorate General of Health Services',
      instrument: 'National Organ Transplant Programme operational budget',
      amount: 'Zero marginal capex, ₹2.4 lakh annual for independent assurance of the tier logic',
      share: '100 percent Union under the National Organ Transplant Programme',
      why:
        'NOTTO already publishes a green corridor standard operating procedure that depends on manual police coordination. Automating the priority decision removes the discretionary step that failed on 11 November 2024, at no hardware cost.',
      legalBasis:
        'Transplantation of Human Organs and Tissues Act 1994 with the 2011 amendment, and the Transplantation of Human Organs and Tissues Rules 2014, which place a duty on the appropriate authority to facilitate the timely transport of retrieved organs.',
      article:
        'Article 21 read with Article 47, which makes the raising of the level of nutrition and the standard of living and the improvement of public health a primary duty of the state. Article 14 is squarely engaged by the tier design: an automated rule that a transplant outranks a protocol movement is the concrete expression of equality before the law in a context where discretion has historically favoured rank.',
      statute: 'Transplantation of Human Organs and Tissues Act 1994; THOT Rules 2014 rule 20 on organ transport',
      bindingMechanism:
        'Rule 20 of the 2014 Rules requires the appropriate authority to ensure transport arrangements for retrieved organs. Because that is a rule made under a central Act it is enforceable by mandamus, and a state that has an automated corridor available and does not use it is in breach of a statutory duty rather than merely a guideline.',
      precedent:
        'NOTTO green corridors have been run manually in Delhi, Chennai and Mumbai for a decade, which establishes the policy intent. Sanjaya only removes the human bottleneck from an already sanctioned procedure.'
    },
    risks: [
      { risk: 'Political pressure to add a runtime override', control: 'There is no code path to add one without a signed build and a two of three quorum' },
      { risk: 'Forged Tier 3 credential', control: 'Credentials are issued by NOTTO and verified against a per issue public key at the node' },
      { risk: 'Two Tier 3 movements collide at one junction', control: 'Earliest deadline first, then arrival order, both deterministic and logged' }
    ],
    stack: ['Go compile time constants', 'ed25519 decision signing', 'NOTTO credential verify', '20 ms settlement loop']
  },
  {
    id: 'M05',
    name: 'Three Ring Triage and Agentic Dispatch',
    tagline: 'Five bounded agents that cannot invent a new tool',
    colour: '#ff9500',
    summary:
      'Dispatch fires only when vision, the inductive loop and a human confirm all agree, which is what holds the false positive rate at or under 1.8 percent. Patients and hazardous material incidents are load balanced across SMS, JK Lon, Mahatma Gandhi and Fortis rather than all being sent to the nearest gate. Five bounded agents run on the node: Verifier, Dispatcher, Corridor Planner, Comms and Auditor. Each has a signed allow list of four to seven tool calls and cannot allocate a new tool at runtime.',
    how: [
      'Ring one is the vision event, ring two is the inductive loop delta, ring three is a human confirm through a geofenced missed call and one time code',
      'The Verifier rejects anything below 99.7 percent fused confidence before a Tier 2 or Tier 3 dispatch',
      'The Dispatcher load balances across receiving facilities on live capability and occupancy, not distance alone',
      'Each agent runs as a separate operating system process under seccomp, with the tool allow list compiled in rather than prompt driven',
      'The Auditor signs every decision and the log is append only and answerable to a Right to Information request'
    ],
    metrics: [
      { label: 'False positive target', value: 'at or under 1.8 percent', note: 'three ring consensus before dispatch' },
      { label: 'Confidence floor', value: '99.7 percent', note: 'for Tier 2 and Tier 3' },
      { label: 'Agents', value: '5 bounded', note: '4 to 7 signed tool calls each' },
      { label: 'Runtime tool allocation', value: 'not possible', note: 'allow list is compiled in' }
    ],
    incident: {
      date: '5 March 2025',
      place: 'Jhotwara, chemical tanker incident',
      toll: '16 admitted after a 38 minute hazardous material wait',
      chain: [
        'Tanker develops a leak in a mixed residential and industrial stretch',
        'First calls describe smoke, so a standard fire appliance is dispatched rather than a hazardous material crew',
        'Crew arrives without decontamination capability and cannot approach',
        'Correct hazardous material response arrives 38 minutes after the first call, by which time sixteen people need admission',
        'All sixteen are sent to the nearest hospital, which does not have the isolation capacity'
      ],
      counterfactual:
        'With M05 the vision ring classifies the placard and the vapour plume, the Verifier escalates to hazardous material on the first call rather than the fourth, and the Dispatcher splits sixteen casualties across four facilities by live isolation capacity instead of sending all of them to one gate.',
      economicCost:
        'Sixteen admissions with respiratory exposure at the public hospital cost per admitted day, plus the 38 minute exposure extension, is approximately ₹74 lakh in direct treatment cost and a substantially larger long term respiratory morbidity burden.',
      source: 'JK Lon Hospital admission log, 5 March 2025'
    },
    costing: {
      capexPerNode: 1400,
      nodes: 142,
      capexTotal: 198800,
      opexAnnual: 720000,
      paybackMonths: 1,
      breakdown: [
        { item: 'Inductive loop controller interface', unit: 1400, qty: 1 },
        { item: 'Missed call and interactive voice response line, annual', unit: 180000, qty: 1 },
        { item: 'Monthly independent red team of the agent allow list, annual', unit: 540000, qty: 1 }
      ]
    },
    funding: {
      authority: 'Ministry of Home Affairs through the Emergency Response Support System 112, with the Rajasthan State Disaster Management Authority',
      instrument: 'Nirbhaya Fund for the safety response component and the State Disaster Response Fund for the hazardous material component',
      amount: '₹1.99 lakh capex, ₹7.2 lakh annual dominated by independent assurance',
      share: 'Nirbhaya Fund is 100 percent Union for the eligible component, State Disaster Response Fund is 75 percent Union and 25 percent state for a general category state',
      why:
        'The Emergency Response Support System already unifies 100, 101 and 108 behind 112. What it does not have is a machine verified consensus before dispatch, which is why a mislabelled call cost 38 minutes at Jhotwara. This is the missing verification layer for an already funded national programme.',
      legalBasis:
        'Disaster Management Act 2005 sections 22 and 30, which place the duty of coordinating a district and state level response on the State Executive Committee and the District Disaster Management Authority. Section 34 requires the District Authority to procure exclusive or preferential use of resources during a disaster.',
      article:
        'Article 21 and Article 47. Article 243W with the Twelfth Schedule entry on fire services and urban planning places the municipal duty. For the safety response component Article 15(3), which permits special provision for women and children, is the constitutional basis on which the Nirbhaya Fund itself rests.',
      statute: 'Disaster Management Act 2005 sections 22, 30 and 34; Nirbhaya Fund guidelines of the Ministry of Finance',
      bindingMechanism:
        'Section 34 of the Disaster Management Act empowers and obliges the District Disaster Management Authority to secure resources for emergency response. The State Disaster Response Fund is a statutory fund constituted under section 48, and the Finance Commission fixes the Union share, so the funding is formulaic rather than discretionary. A project that demonstrably shortens hazardous material response falls inside the permitted expenditure heads without a special sanction.',
      precedent:
        'The Nirbhaya Fund has financed the Emergency Response Support System rollout across states including Rajasthan, which establishes both the eligibility and the disbursement route.'
    },
    risks: [
      { risk: 'Prank calls gaming the human confirm ring', control: 'Registered missed call number, interactive voice response, one time code geofenced to within 50 m, serial abusers throttled' },
      { risk: 'Agent hallucination or prompt injection through a malicious update', control: 'Allow lists are compiled in, agents are separate seccomp processes, over the air updates need a two of three hardware quorum' },
      { risk: 'Load balancing sends a patient past a capable hospital', control: 'Capability filter is applied before the distance sort, never after' }
    ],
    stack: ['Three ring consensus', 'Five seccomp bounded agents', 'Signed tool allow lists', 'Append only RTI log']
  }
]

export const PROGRAMME_TOTAL = {
  capex: MODULES.reduce((s, m) => s + m.costing.capexTotal, 0),
  opex: MODULES.reduce((s, m) => s + m.costing.opexAnnual, 0),
  nodes: 142
}
