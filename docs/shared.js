/* Mapping from dealer data to Facebook's exact option names, plus the
 * description writer. Option lists were read from the live
 * facebook.com/marketplace/create/vehicle form (Car/Truck). */
(function (global) {
  const FB = {
    vehicleTypes: ['Car/Truck', 'Motorcycle', 'Powersport', 'RV/Camper', 'Trailer', 'Boat', 'Commercial/Industrial', 'Other'],
    makes: ['Acura', 'Alfa Romeo', 'Aston Martin', 'Audi', 'BMW', 'Bentley', 'Buick', 'CODA', 'Cadillac', 'Chevrolet', 'Chrysler', 'Daewoo', 'Daihatsu', 'Dodge', 'Eagle', 'Ferrari', 'Fiat', 'Fisker', 'Ford', 'Freightliner', 'GMC', 'Genesis', 'Geo', 'Honda', 'Hummer', 'Hyundai', 'Infiniti', 'Isuzu', 'Jaguar', 'Jeep', 'Kia', 'Lamborghini', 'Land Rover', 'Lexus', 'Lincoln', 'Lotus', 'Lucid', 'MINI', 'Maserati', 'Maybach', 'Mazda', 'Mclaren', 'Mercedes-Benz', 'Mercury', 'Mitsubishi', 'Nissan', 'Oldsmobile', 'Panoz', 'Plymouth', 'Polestar', 'Pontiac', 'Porsche', 'Ram', 'Rivian', 'Rolls-Royce', 'SRT', 'Saab', 'Saturn', 'Scion', 'Smart', 'Subaru', 'Suzuki', 'Tesla', 'Toyota', 'Volkswagen', 'Volvo'],
    bodyStyles: ['Coupe', 'Truck', 'Sedan', 'Hatchback', 'SUV', 'Convertible', 'Wagon', 'Minivan', 'Small Car', 'Other'],
    colors: ['Black', 'Blue', 'Brown', 'Gold', 'Green', 'Gray', 'Pink', 'Purple', 'Red', 'Silver', 'Orange', 'White', 'Yellow', 'Charcoal', 'Off white', 'Tan', 'Beige', 'Burgundy', 'Turquoise'],
    conditions: ['Excellent', 'Very good', 'Good', 'Fair', 'Poor'],
    fuelTypes: ['Diesel', 'Electric', 'Gasoline', 'Flex', 'Hybrid', 'Petrol', 'Plug-in hybrid', 'Other'],
    transmissions: ['Automatic transmission', 'Manual transmission'],
  };

  const DEFAULT_SETTINGS = {
    location: 'Edmonds, Washington',
    fillLocation: false,
    condition: 'Excellent',
    opening: '\u{1F4CD} Contact me, Dat, for more information or schedule for test drive!!!',
    aiProvider: 'gemini',
    autoRenew: false,
    postsPerDay: 5,
    postPace: 'careful',
    publishOnPost: true,
    autopilot: true,
    workWhere: 'window',
    liveSyncMin: 15,
    busyTimes: true,
    matchDealerPrice: true,
    autoSoldFromDealer: true,
    cloudUrl: 'https://auiprvcueqekuhuxepjp.supabase.co',
    cloudKey: 'sb_publishable_bgpi0s-mZeWhG6Mo3seTiA_Ug7eyR6o',
    geminiKey: '',
    apiKey: '',
    useAI: true,
    removeBanner: true,
    sortPhotos: true,
    autoFill: true,
    fillVin: false,
    maxPhotos: 20,
  };

  const lc = (s) => (s || '').toLowerCase();
  const tidy = (s) => (s || '').replace(/\s+/g, ' ').trim();

  function mapMake(raw) {
    const n = lc(raw).replace(/[^a-z]/g, '');
    if (!n) return '';
    if (n === 'chevy') return 'Chevrolet';
    if (n === 'vw') return 'Volkswagen';
    if (n === 'mercedes' || n === 'mercedesbenz') return 'Mercedes-Benz';
    return FB.makes.find((m) => m.toLowerCase().replace(/[^a-z]/g, '') === n) || tidy(raw);
  }

  // Ordered: most specific first.
  const EXT_RULES = [
    [/burgundy|maroon|wine|merlot|garnet|cabernet/, 'Burgundy'],
    [/charcoal/, 'Charcoal'],
    [/off ?white|ivory|cream/, 'Off white'],
    [/turquoise|teal|aqua/, 'Turquoise'],
    [/modern steel|sonic gr[ae]y|meteorite|urban gr[ae]y|pewter|graphite|gunmetal|magnetic|smoke|lunar rock|polished metal|granite|slate|tungsten|iridium|storm|steel|gr[ae]y/, 'Gray'],
    [/silver|platinum(?! white)/, 'Silver'],
    [/white|snow|glacier|pearl white|platinum white/, 'White'],
    [/black|obsidian black|ebony|onyx|jet/, 'Black'],
    [/blue|obsidian|still night|aegean|navy|sapphire|cobalt|indigo|lapis|boost|canyon river|midnight/, 'Blue'],
    [/red|ruby|crimson|cherry|scarlet|rallye|san marino|radiant/, 'Red'],
    [/green|forest|olive|sage|emerald|jade/, 'Green'],
    [/brown|bronze|copper|mocha|espresso|chestnut|java|mahogany|caramel/, 'Brown'],
    [/gold|champagne/, 'Gold'],
    [/orange|molten lava|tangerine/, 'Orange'],
    [/yellow/, 'Yellow'],
    [/purple|violet|plum/, 'Purple'],
    [/pink/, 'Pink'],
    [/beige|sand|desert|khaki|stone|parchment|cashmere/, 'Beige'],
    [/\btan\b|saddle|camel/, 'Tan'],
  ];
  const INT_RULES = [
    [/black|ebony|jet|onyx/, 'Black'],
    [/gr[ae]y|graphite|ash/, 'Gray'],
    [/ivory|beige|sand|parchment|cashmere|stone|cream|almond|light/, 'Beige'],
    [/\btan\b|saddle|camel|caramel/, 'Tan'],
    [/brown|mocha|espresso|java|cocoa|chestnut/, 'Brown'],
    [/red|burgundy|maroon/, 'Red'],
    [/white/, 'White'],
    [/blue|navy/, 'Blue'],
  ];
  function mapColor(raw, rules) {
    const s = lc(raw);
    if (!s) return '';
    const exact = FB.colors.find((c) => c.toLowerCase() === s);
    if (exact) return exact;
    const hit = rules.find(([re]) => re.test(s));
    return hit ? hit[1] : '';
  }

  function mapBody(raw, model, trim) {
    const r = lc(raw);
    const m = lc(`${model} ${trim}`);
    if (/hatch/.test(r + ' ' + m)) return 'Hatchback';
    if (/coupe/.test(r + ' ' + m)) return 'Coupe';
    if (/convertible|cabrio|roadster/.test(r + ' ' + m)) return 'Convertible';
    const byModel = [
      [/odyssey|sienna|pacifica|carnival|sedona|grand caravan|quest|town & country/, 'Minivan'],
      [/ridgeline|f-?\d{3}|silverado|sierra|tacoma|tundra|\bram\b|frontier|ranger|colorado|canyon|gladiator|maverick|santa cruz|titan|crew ?cab|super ?crew|pickup/, 'Truck'],
      [/cr-?v|hr-?v|pilot|passport|prologue|element|rav4|highlander|4runner|sequoia|rogue|murano|pathfinder|armada|tucson|santa fe|palisade|kona|sorento|sportage|telluride|seltos|cx-?\d|mdx|rdx|zdx|explorer|expedition|escape|edge|bronco|equinox|traverse|blazer|tahoe|suburban|yukon|acadia|terrain|wrangler|cherokee|compass|outback|forester|crosstrek|ascent|xc\d0|\bx[1-7]\b|\bq[3-8]\b|\b(gx|rx|nx|ux|tx)\b|model [xy]|tiguan|atlas|id\.?4|venza|outlander|enclave|encore|envision/, 'SUV'],
      [/\bfit\b|versa note|golf|mazda3 hatch|bolt/, 'Hatchback'],
      [/civic|accord|insight|clarity|camry|corolla|sentra|altima|elantra|sonata|jetta|passat|malibu|impala|fusion|mazda3|mazda6|legacy|impreza|\btlx\b|\bilx\b|s60|s90|model 3|model s/, 'Sedan'],
    ];
    const bm = byModel.find(([re]) => re.test(m));
    if (bm) return bm[1];
    if (/sport utility|suv|crossover/.test(r)) return 'SUV';
    if (/sedan|4dr car/.test(r)) return 'Sedan';
    if (/pickup|truck|cab/.test(r)) return 'Truck';
    if (/minivan|van/.test(r)) return 'Minivan';
    if (/wagon/.test(r)) return 'Wagon';
    return '';
  }

  function mapFuel(raw, model, trim) {
    const s = lc(`${raw} ${model} ${trim}`);
    if (/plug-?in|phev/.test(s)) return 'Plug-in hybrid';
    if (/hybrid/.test(s)) return 'Hybrid';
    if (/electric|\bev\b|battery|prologue|model [3sxy]|id\.?4|ioniq [56]|bolt|leaf|e-tron|mach-e|lightning|polestar/.test(s)) return 'Electric';
    if (/diesel|tdi/.test(s)) return 'Diesel';
    if (/flex|e85/.test(s)) return 'Flex';
    return 'Gasoline';
  }

  function mapTransmission(raw) {
    return /manual|stick|\b\d ?mt\b|m\/t/i.test(raw || '') ? 'Manual transmission' : 'Automatic transmission';
  }

  function modelLine(d) {
    let model = tidy(d.model);
    let trim = tidy(d.trim);
    if (trim && lc(trim).startsWith(lc(model))) trim = tidy(trim.slice(model.length));
    trim = trim.replace(/\b([2-5] ?dr|sport utility|cvt|automatic|\d\.\dL)\b/gi, '').replace(/\s+/g, ' ').trim();
    const drive = d.drive === 'AWD' || d.drive === '4WD' ? d.drive : '';
    let line = tidy(`${model} ${trim}`);
    if (drive && !new RegExp(`\\b${drive}\\b`, 'i').test(line)) line += ` ${drive}`;
    return line;
  }

  // ---- description ------------------------------------------------------
  const FEATURES = [
    { id: 'awd', test: (d) => d.drive === 'AWD', label: () => 'all wheel drive' },
    { id: '4wd', test: (d) => d.drive === '4WD', label: () => 'four wheel drive' },
    { id: 'hybrid', test: (d) => d.fuel === 'Hybrid' || d.fuel === 'Plug-in hybrid', label: () => 'hybrid fuel economy' },
    { id: 'ev', test: (d) => d.fuel === 'Electric', label: () => 'all electric driving' },
    { id: 'thirdrow', re: /3rd row|third row|(7|8)[\s-]?passenger/i, test: (d) => d.seats >= 7, label: () => 'third row seating' },
    { id: 'carplay', re: /apple ?carplay|android auto/i, label: (t) => (/carplay/i.test(t) && /android auto/i.test(t) ? 'Apple CarPlay and Android Auto' : /carplay/i.test(t) ? 'Apple CarPlay' : 'Android Auto') },
    { id: 'heatedleather', test: (d, t) => /heated (front )?seats?/i.test(t) && /leather(?![\s-]?wrapped)/i.test(t), label: () => 'heated leather seats', covers: ['heated', 'leather'] },
    { id: 'roof', re: /moonroof|sunroof|panoramic/i, label: (t) => (/panoramic/i.test(t) ? 'a panoramic roof' : /moonroof/i.test(t) ? 'a moonroof' : 'a sunroof') },
    { id: 'oneowner', re: /\bone owner\b|\b1[\s-]owner\b|single owner/i, label: () => 'a one owner history' },
    { id: 'remote', re: /remote (engine )?start/i, label: () => 'remote start' },
    { id: 'heated', re: /heated (front )?(seats?|steering)/i, label: () => 'heated seats' },
    { id: 'leather', re: /leather(?![\s-]?wrapped)/i, label: () => 'leather seats' },
    { id: 'adaptive', re: /adaptive cruise|honda sensing/i, label: () => 'adaptive cruise control' },
    { id: 'blind', re: /blind ?spot|lanewatch/i, label: () => 'blind spot monitoring' },
    { id: 'nav', re: /navigation|\bnavi\b/i, label: () => 'built in navigation' },
    { id: 'liftgate', re: /power (lift ?gate|tailgate|hatch)/i, label: () => 'a power liftgate' },
    { id: 'wireless', re: /wireless (phone )?charg/i, label: () => 'wireless charging' },
    { id: 'tow', re: /tow(ing)? (package|pkg|hitch)|trailer hitch/i, label: () => 'a tow package' },
    { id: 'camera', re: /back ?up camera|rear ?view camera|multi.?angle/i, label: () => 'a backup camera' },
  ];

  function topFeatures(raw, fb) {
    const text = [(raw.features || []).join(' | '), raw.dealerDescription, raw.headline, raw.trim].join(' | ');
    const d = { drive: raw.drive, seats: raw.seats, fuel: fb.fuelType, mileage: fb.mileage, year: fb.year };
    const used = new Set();
    const out = [];
    for (const f of FEATURES) {
      if (out.length >= 3) break;
      if (used.has(f.id)) continue;
      const ok = (f.test && f.test(d, text)) || (f.re && f.re.test(text));
      if (!ok) continue;
      out.push(f.label(text));
      used.add(f.id);
      (f.covers || []).forEach((c) => used.add(c));
      if (f.id === 'awd' || f.id === '4wd') { used.add('awd'); used.add('4wd'); }
    }
    return out;
  }

  const joinList = (a) => (a.length <= 1 ? a.join('') : a.length === 2 ? `${a[0]} and ${a[1]}` : `${a.slice(0, -1).join(', ')}, and ${a[a.length - 1]}`);
  const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

  // ---- CARFAX ------------------------------------------------------------
  // Original in-service date: the earliest first sale event in the detailed
  // history ("Registration issued or renewed", "Vehicle sold", "Vehicle purchase
  // reported", "Title issued or updated", "First owner reported").
  // Returns "YYYY-MM-DD" or ''.
  function firstSaleDate(text) {
    const start = text.search(/Detailed History/i);
    const lines = (start >= 0 ? text.slice(start) : text).split('\n').map((s) => s.trim()).filter(Boolean);
    const SALE = /Registration issued or renewed|Vehicle purchase reported|Vehicle sold|Title issued or updated|First owner reported|Titled or registered/i;
    let date = null, best = null, first = null;
    for (const l of lines) {
      const m = l.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
      if (m) { date = `${m[3]}-${m[1]}-${m[2]}`; if (!first || date < first) first = date; continue; }
      if (date && SALE.test(l) && (!best || date < best)) best = date;
    }
    // Dat's rule: the warranty runs 7 years from the first date on the CARFAX.
    return first || best || '';
  }

  // Honda True Certified warranty line from the dealer's terms and the in-service date.
  function certifiedInfo(raw, carfax) {
    if (!raw.certified) return null;
    const months = raw.warrantyMonths || 84;
    const miles = raw.warrantyMiles || 100000;
    const years = months % 12 ? `${months} month` : `${months / 12} year`;
    const terms = `${years}/${Number(miles).toLocaleString('en-US')} mile`;
    const info = { name: raw.certified, terms, months, miles, until: '', expired: false };
    const start = carfax && carfax.inServiceDate;
    if (start) {
      const d = new Date(start + 'T12:00:00');
      d.setMonth(d.getMonth() + months);
      info.until = String(d.getFullYear());
      info.expired = d < new Date();
    }
    if (raw.mileage && raw.mileage >= miles) info.expired = true;
    return info;
  }

  // A Honda that just arrived (the dealer page still shows the catalog picture) and fits
  // HondaTrue Certified (up to 6 years old, under 80,000 miles) gets certified after reconditioning.
  // Warranty: 7 years / 100,000 miles from the original in-service date (or the model year).
  function willCertifyInfo(raw, carfax) {
    if (raw.certified || raw.willCertify === false) return null;
    // You ticked "Honda Certified": it will be, whatever its photos or age.
    if (raw.willCertify === true) {
      const s = carfax && carfax.inServiceDate;
      if (!s) return { until: '', now: true };
      const u = new Date(s + 'T12:00:00').getFullYear() + 7;
      return u > new Date().getFullYear() ? { until: String(u), now: true } : { until: '', now: true, expired: true };
    }
    if (!raw.stockPhotos || !/honda/i.test(raw.make || '')) return null;
    const year = Number(raw.year) || 0, now = new Date().getFullYear();
    if (!year || now - year > 6 || (raw.mileage && raw.mileage >= 80000)) return null;
    // 7 years from the first date on the CARFAX. Without it, no year is promised (the model year
    // is only a guess: cars are often first sold the year before).
    const start = carfax && carfax.inServiceDate;
    if (!start) return { until: '' };
    const until = new Date(start + 'T12:00:00').getFullYear() + 7;
    if (until <= now) return null;
    return { until: String(until) };
  }

  function certifiedSentence(c) {
    if (!c) return '';
    // Short and simple, like Dat writes it: "Honda True Certified with warranty through 2031."
    if (c.expired) return `${c.name}.`;
    return c.until ? `${c.name} with warranty through ${c.until}.` : `${c.name} with Honda warranty.`;
  }
  // Reads the text of a CARFAX report. Returns every fact found, split into
  // positives (safe to advertise) and negatives (never sent to the writer).
  function parseCarfax(text) {
    const t = text || '';
    if (!/carfax/i.test(t)) return null;
    const num = (re) => { const m = t.match(re); return m ? parseInt(m[1], 10) : null; };
    const owners = /CARFAX 1-Owner|\b1 Previous Owner\b/i.test(t) ? 1 : num(/(\d+)\s+Previous Owners?/i);
    const serviceRecords = num(/(\d+)\s+Service History Records?/i);
    // Real events read "Damage reported: minor damage"; the clean summary reads
    // "No Accidents or Damage Reported", which must not count.
    const damage = /\b(Damage|Accident) reported:/i.test(t) ||
      /(?<!No )(structural damage|airbag deployment|total loss|frame damage) reported/i.test(t);
    const noAccidents = !damage && /No accidents? or damage reported/i.test(t);
    const titleGuarantee = /None of these title problems were reported/i.test(t);
    const titleProblem = /title problem reported|(salvage|rebuilt|junk|flood|lemon|fire|hail)( title| brand)? (reported|issued)/i.test(t);
    const lastState = (t.match(/Last Owned in ([A-Z][A-Za-z ]+?)\s*(?:\n|$)/) || [])[1] || '';
    const f = {
      owners,
      serviceRecords,
      personal: /Personal Vehicle/i.test(t),
      lastState,
      damage,
      noAccidents,
      cleanTitle: titleGuarantee && !titleProblem,
      homegrown: /CARFAX Homegrown/i.test(t),
      recentlyServiced: /recently serviced/i.test(t),
      lowMileageOwner: /Low mileage!/i.test(t),
      value: (t.match(/\b(GREAT|GOOD) VALUE\b/) || [])[1] || '',
      greatReliability: /GREAT RELIABILITY/.test(t),
      noOpenRecalls: /No open recalls/i.test(t),
      fleetOrRental: /\b(Rental|Fleet|Commercial) Vehicle\b/i.test(t),
      inServiceDate: firstSaleDate(t),
    };
    const positives = [];
    if (f.owners === 1) positives.push('One owner');
    if (f.cleanTitle) positives.push('Clean title');
    if (f.noAccidents) positives.push('No accidents or damage reported');
    if (f.serviceRecords >= 3) positives.push('Well serviced');
    if (f.homegrown) positives.push('Sold and serviced right here at Lynnwood Honda');
    if (f.personal && !f.fleetOrRental) positives.push('Personal vehicle, not a rental or fleet car');
    if (/^washington$/i.test(f.lastState) && f.personal) positives.push('Locally owned in Washington');
    if (f.recentlyServiced) positives.push('Recently serviced');
    if (f.greatReliability) positives.push('CARFAX rates its reliability as great');
    if (f.noOpenRecalls) positives.push('No open recalls');
    const negatives = [];
    if (f.damage) negatives.push('damage or accident reported');
    if (f.owners > 1) negatives.push(`${f.owners} previous owners`);
    if (f.fleetOrRental) negatives.push('rental, fleet or commercial use');
    if (titleGuarantee && titleProblem) negatives.push('title problem');
    return { ...f, positives, negatives };
  }

  // How the miles compare with the usual ~12,000 a year for a car this age.
  function milesInfo(fb) {
    if (!fb.mileage || !fb.year) return null;
    const age = Math.max(1, new Date().getFullYear() - Number(fb.year) + 0.5);
    const perYear = Math.round(fb.mileage / age / 100) * 100;
    // Dat's rule: never call the miles low (or comment on them at all) in a post.
    const level = '';
    return { perYear, age, level };
  }
  function milesNote(fb) {
    const m = milesInfo(fb);
    return m && m.level ? `${m.level === 'super' ? 'well below average' : 'low'} for the year, about ${m.perYear.toLocaleString('en-US')} miles a year` : '';
  }

  // What makes THIS car different, most unusual first. The writer builds the post around these.
  function standouts(raw, fb, carfax, settings) {
    const out = [];
    const hist = carfax ? carfax.positives : [];
    const has = (re) => hist.some((h) => re.test(h));
    const year = Number(fb.year) || 0;
    const age = new Date().getFullYear() - year;
    const model = (fb.model || '').split(' ')[0];
    const miles = fb.mileage ? Number(fb.mileage).toLocaleString('en-US') : '';
    const m = milesInfo(fb);
    if (m && m.level === 'super') out.push(`Only ${miles} miles on a ${year} ${model}. That's about ${m.perYear.toLocaleString('en-US')} miles a year when most cars do about 12,000`);
    else if (m && m.level === 'low') out.push(`${miles} miles, low for a ${year} (about ${m.perYear.toLocaleString('en-US')} a year)`);
    const cert = certifiedSentence(certifiedInfo(raw, carfax));
    if (cert) out.push(cert);
    if (has(/^One owner/)) out.push('One owner');
    const clean = [has(/^Clean title/) && 'clean title', has(/^No accidents/) && 'no accidents reported'].filter(Boolean);
    if (clean.length) out.push(cap(joinList(clean)));
    if (has(/^No accidents/) && /^(Excellent|Very good)$/i.test((settings && settings.condition) || fb.condition || '')) out.push('Clean condition');
    if (has(/Well serviced|serviced right here/i)) out.push(has(/serviced right here/i) ? 'Well serviced, sold and serviced right here at Lynnwood Honda' : 'Well serviced');
    if (has(/Locally owned/)) out.push('Locally owned in Washington');
    if (raw.drive === 'AWD' || raw.drive === '4WD') out.push(raw.drive === 'AWD' ? 'AWD' : '4WD');
    if (fb.fuelType === 'Hybrid' || fb.fuelType === 'Plug-in hybrid' || fb.fuelType === 'Electric') out.push(fb.fuelType === 'Electric' ? 'All electric' : 'Hybrid');
    if (/manual/i.test(raw.transmission || '') || /\b6MT|manual\b/i.test(raw.trim || '')) out.push('Manual transmission');
    // Features that are notable for this car's age and class, not a list of everything.
    const text = [(raw.features || []).join(' | '), raw.dealerDescription].join(' | ');
    if (raw.seats >= 7 || /3rd row|third row/i.test(text)) out.push('Third row seating');
    if (age >= 8 && /apple ?carplay|android auto/i.test(text)) out.push('Apple CarPlay / Android Auto, rare for its year');
    if (age >= 10 && /back ?up camera|rear ?view camera/i.test(text)) out.push('Backup camera, rare for its year');
    if (/panoramic/i.test(text)) out.push('Panoramic roof');
    return out;
  }

  // Everything the writer is allowed to use. Negatives are never included.
  function factsFor(raw, fb, carfax, settings) {
    return {
      vehicle: `${fb.year} ${fb.make} ${fb.model}`.trim(),
      mileage: fb.mileage ? `${Number(fb.mileage).toLocaleString('en-US')} miles${milesNote(fb) ? ` (${milesNote(fb)})` : ''}` : '',
      drive: raw.drive === 'AWD' ? 'AWD (all wheel drive)' : raw.drive === '4WD' ? '4WD (four wheel drive)' : '',
      exterior: raw.exteriorColor || '',
      interior: raw.interiorColor || '',
      body: fb.bodyStyle,
      fuel: fb.fuelType,
      engine: raw.engine || '',
      seats: raw.seats || '',
      standouts: standouts(raw, fb, carfax, settings),
      topFeatures: topFeatures(raw, fb),
      allFeatures: (raw.features || []).slice(0, 60),
      verifiedHistory: carfax ? carfax.positives : [],
      certified: certifiedSentence(certifiedInfo(raw, carfax)),
    };
  }

  // The 3 or 4 features buyers care most about, most appealing first.
  // Leatherette is not leather, and a leather steering wheel or shifter isn't leather seats.
  const KEY_FEATURES = [
    ['leather', /leather(?!ette)(?![\s-]*(wrapped|steering|shift|wheel))/i, 'leather seats'],
    ['heated', /heated (front |leather |and |ventilated )*seats?|seat heaters?/i, 'heated seats'],
    ['vent', /ventilated|cooled seats?/i, 'ventilated seats'],
    ['wheel', /heated (leather )?steering/i, 'a heated steering wheel'],
    ['pano', /panoramic/i, 'a panoramic roof'],
    ['roof', /moon ?roof|sun ?roof/i, 'a moonroof'],
    ['audio', /\bbose\b|premium (sound|audio)|\bels\b|harman|jbl|bang & olufsen|burmester/i, 'a premium sound system'],
    ['hud', /head[- ]?up display/i, 'a head-up display'],
    ['cam360', /\b360[- ]?(°|degree)?[- ]?(view |surround )?camera|surround view|multi[- ]?view camera/i, 'a 360 camera'],
    ['park', /parking sensors?|park distance|parking sonar/i, 'parking sensors'],
    ['wcp', /wireless (apple )?carplay/i, 'wireless Apple CarPlay'],
    ['nav', /navigation|\bnavi\b|\bgps\b/i, 'navigation'],
    ['remote', /remote (engine )?start/i, 'remote start'],
    ['acc', /adaptive cruise/i, 'adaptive cruise control'],
    ['third', /3rd row|third row/i, 'a third row'],
    ['lift', /power (lift ?gate|tailgate|hatch)/i, 'a power liftgate'],
    ['charge', /wireless (phone )?charg/i, 'wireless charging'],
    ['blind', /blind spot/i, 'blind spot monitoring'],
    ['cp', /apple carplay|android auto/i, 'Apple CarPlay'],
  ];
  const carName = (raw) => `${raw.year || ''} ${raw.make || ''} ${raw.model || ''} ${raw.trim || ''}`.replace(/\s+/g, ' ').trim();
  // Section headings on dealer pages ("Audio & Navigation") aren't features.
  const HEADING = /^(audio|entertainment|technology|infotainment|media|sound)\s*(&|and|\/)\s*(navigation|gps)$/i;
  const idsIn = (lines) => new Set(KEY_FEATURES.filter(([, re]) => (lines || []).some((l) => l && !HEADING.test(String(l).trim()) && re.test(l))).map(([id]) => id));
  // What the dealer states for sure (its Key Features list, and the trim name: "EX-L Navi"),
  // and what the rest of the page only suggests.
  function featureEvidence(raw) {
    return { sure: idsIn([...(raw.keyFeatures || []), raw.trim, raw.model]), maybe: idsIn([...(raw.features || []), raw.dealerDescription]) };
  }
  // raw.featCheck: { car, web, says: { leather: 'no', remote: 'yes', ... } } = the trim looked up by the AI.
  // Named only when: the dealer states it and the lookup doesn't say no; or the lookup says yes and the
  // page suggests it too; or, when that leaves fewer than 3, a lookup on the web says yes.
  function featureIds(raw) {
    const { sure, maybe } = featureEvidence(raw);
    const c = raw.featCheck && raw.featCheck.car === carName(raw) ? raw.featCheck : { says: {} };
    const says = (id) => (c.says || {})[id] || '';
    const ok = new Set(KEY_FEATURES.map(([id]) => id).filter((id) => (sure.has(id) && says(id) !== 'no') || (maybe.has(id) && says(id) === 'yes')));
    if (ok.size < 3 && c.web) KEY_FEATURES.forEach(([id]) => { if (says(id) === 'yes') ok.add(id); });
    return ok;
  }
  // Suggested by the page but left out (for the log).
  function featuresLeftOut(raw) {
    const { sure, maybe } = featureEvidence(raw), ok = featureIds(raw);
    return KEY_FEATURES.filter(([id]) => (sure.has(id) || maybe.has(id)) && !ok.has(id)).map(([, , label]) => label);
  }
  // Features a text claims that the draft doesn't have ("" when none).
  function extraFeature(text, draft) {
    const hit = KEY_FEATURES.find(([, re]) => re.test(text) && !re.test(draft || ''));
    return hit ? hit[2] : '';
  }
  function keyFeatures(raw) {
    const has = featureIds(raw);
    if (has.has('pano')) has.delete('roof');
    if (has.has('wcp')) has.delete('cp');
    const out = [];
    for (const [id, , label] of KEY_FEATURES) {
      if (!has.has(id) || out.length >= 4) continue;
      if (id === 'heated' && has.has('leather')) { out[out.indexOf('leather seats')] = 'heated leather seats'; continue; }
      out.push(label);
    }
    return out;
  }

  // Dat's own post shape (from his RDX post), filled with THIS car's facts:
  // 1) Recently arrived! + car + its biggest standout  2) history  3) well cared for ... making it a great ...  4) "...like this are getting harder to find!"
  function describe(raw, fb, settings, carfax) {
    const s = settings || {};
    const hist = carfax ? carfax.positives || [] : [];
    const has = (re) => hist.some((h) => re.test(h));
    const year = Number(fb.year) || '';
    const modelWord = (fb.model || raw.model || '').split(' ')[0];
    const awd = raw.drive === 'AWD' ? 'AWD' : raw.drive === '4WD' ? '4WD' : '';
    let name = `${fb.year} ${fb.make} ${fb.model}`.replace(/\s+/g, ' ').trim();
    if (awd && !new RegExp(`\\b${awd}\\b`).test(name)) name += ` ${awd}`;
    const miles = fb.mileage ? Number(fb.mileage).toLocaleString('en-US') : '';
    const m = milesInfo(fb);
    const serviced = has(/Well serviced|serviced right here/i);
    const here = has(/serviced right here/i);
    const oneOwner = has(/^One owner/);
    const cleanTitle = has(/^Clean title/);
    const noAcc = has(/^No accidents/);
    const local = has(/Locally owned/);
    const cleanCond = noAcc && /^(Excellent|Very good)$/i.test(s.condition || fb.condition || '');
    const hybrid = /hybrid|electric/i.test(fb.fuelType || '');
    const thrifty = hybrid || (raw.mpgHwy && raw.mpgHwy >= 33);
    const text = [(raw.features || []).join(' | '), raw.dealerDescription].join(' | ');
    const age = new Date().getFullYear() - (Number(fb.year) || 0);

    // 1. Lead: the biggest standout, with real numbers.
    const withBits = [];
    if (m && m.level === 'super') withBits.push(`only ${miles} miles (under half the usual miles for a ${year})`);
    else if (m && m.level === 'low') withBits.push(`low miles (${miles})`);
    if (serviced) withBits.push(here ? 'an excellent service history right here at Lynnwood Honda' : 'an excellent service history');
    const lead = `Recently arrived! ${name}${withBits.length ? ' with ' + joinList(withBits) : ''}.`;
    const will = willCertifyInfo(raw, carfax);
    const cert = certifiedSentence(certifiedInfo(raw, carfax)) ||
      (!will ? ''
        // You ticked "Honda Certified": it is certified (no "will be").
        : will.now ? (will.until ? `Honda Certified Pre-Owned, with the Honda warranty up to ${will.until}!` : 'Honda Certified Pre-Owned!')
        : will.until ? `Will be reconditioned and Honda Certified Pre-Owned, with the Honda warranty up to ${will.until}!` : 'Will be reconditioned and Honda Certified Pre-Owned, with the Honda warranty!');

    // 2. History, only what CARFAX shows.
    const histBits = [oneOwner && 'One owner', cleanTitle && 'clean title', noAcc && 'no accidents reported', local && 'locally owned'].filter(Boolean);
    const history = histBits.length ? cap(joinList(histBits)) + '.' : '';

    // 3. Condition + the trim's best features (from the dealer's feature list, or the AI's trim knowledge).
    // A car that hasn't been reconditioned yet isn't described as "well cared for".
    const care = cleanCond && !will ? 'Well cared for and in clean condition.' : '';
    const feats = keyFeatures(raw);
    const trimName = (raw.trim || '').replace(/\b(AWD|FWD|4WD|2WD|CVT|Automatic|Manual|Sedan|Hatchback|Coupe)\b/gi, '').replace(/\s+/g, ' ').trim();
    const featLine = feats.length >= 2 ? `Comes equipped with ${joinList(feats)}.` : '';

    // 4. Closing, specific to this car.
    const plural = /^[A-Z0-9-]+$/.test(modelWord) ? modelWord + 's' : /(s|x|z|ch|sh)$/i.test(modelWord) ? modelWord + 'es' : modelWord + 's';
    // Only say it's hard to find or in demand when that's actually true for this car:
    // the AI's market check (raw.market) or a rarity score from the car's own facts.
    const mk = raw.market || null;
    const manual = /manual/i.test(raw.transmission || '');
    let rarity = 0;
    if (m && m.level === 'super') rarity += 2; else if (m && m.level === 'low' && age >= 6) rarity += 1;
    if (oneOwner && m && m.level) rarity += 1;
    if (manual && age <= 15) rarity += 1;
    if (/\b(Type R|Si|TRD|Trail ?Hawk|Rubicon|Raptor|GT|Wilderness|Black Edition|TrailSport)\b/i.test(`${fb.model} ${raw.trim || ''}`)) rarity += 2;
    // A popular model alone ("Odysseys are in high demand") is never a reason: only low miles
    // that really stand out, or a market check that found it rare AND it has low miles.
    let close = '';
    const lowMilesLine = mk && mk.closing && /mile|\d/i.test(mk.closing);
    if ((mk && mk.rare) || (m && m.level === 'super')) {
      if (lowMilesLine) close = mk.closing;
      else close = `${m && m.level ? 'Low-mileage ' : ''}${oneOwner ? 'one-owner ' : ''}${plural} like this are getting harder to find!`;
    } else if (!mk && rarity >= 2) close = manual ? `Manual ${plural} like this are getting hard to find!` : `${m && m.level ? 'Low-mileage ' : ''}${oneOwner ? 'one-owner ' : ''}${plural} like this are getting harder to find!`;
    // Dat's rule: no "sells fast" / "hard to find" unless the miles are low for the year
    // (a 2012 with only 50k, say). A popular model with normal miles isn't special.
    if (!(m && m.level)) close = '';
    close = close.replace(/^(\w)/, (c) => c.toUpperCase());

    // Dat's order: history, then the certified / warranty line, then notes, and the features last.
    // Your own notes from the import box ("new timing belt done, no smoke, no pets").
    // Notes the CARFAX line already says ("one owner", "no accidents") aren't repeated.
    const said = lc(history);
    const hl = highlightList(raw).filter((h) => !(/^(1|one)[\s-]owner$/i.test(h) && /one owner/.test(said)) && !(/^no accidents?$/i.test(h) && /no accidents/.test(said)) && !(/^clean title$/i.test(h) && /clean title/.test(said)));
    // One sentence, not a list of fragments: "Plus new tires, timing belt done, no smoke and no pets."
    const low = hl.map((h) => h.charAt(0).toLowerCase() + h.slice(1));
    const hlLine = !hl.length ? '' : hl.length === 1 && hl[0].split(/\s+/).length >= 4 ? cap(hl[0]) + '.' : `Plus ${joinList(low)}.`;
    return [s.opening, [lead, history, cert, hlLine, care, featLine, cert ? '' : close].filter(Boolean).join(' ')].filter(Boolean).join('\n');
  }

  // "new timing belt done, no smoke\nno pets" -> ['New timing belt done', 'No smoke', 'No pets']
  function highlightList(raw) {
    return String((raw && raw.highlights) || '').split(/[\n,;•]+|\s+-\s+/).map((x) => x.replace(/^[\s\-*•]+|[\s.!]+$/g, '').trim()).filter((x) => x.length > 1).slice(0, 8)
      .map((x) => x.charAt(0).toUpperCase() + x.slice(1));
  }

  // The facts a description must keep (used to throw out AI text that drifted).
  function mustKeep(raw, fb, carfax) {
    const keep = [];
    const m = milesInfo(fb);
    if (m && m.level && fb.mileage) keep.push(Number(fb.mileage).toLocaleString('en-US'));
    const cert = certifiedSentence(certifiedInfo(raw, carfax));
    if (cert) keep.push((cert.match(/\b20\d\d\b/) || [])[0] || 'Certified');
    const will = willCertifyInfo(raw, carfax);
    if (will) keep.push(will.until);
    // Each of your notes must survive: its most telling word ("timing", "smoke", "pets").
    // Only the root of its most telling word, so it can be reworded: "no smoke" -> "smok" (matches
    // "non-smoking"), "new tires" -> "tire", "timing belt done" -> "timi".
    highlightList(raw).forEach((h) => {
      const w = h.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).filter((x) => x.length > 3 && !/^(done|with|just|have|been|very|good|great|clean|recently|brand|replaced|installed|fresh|owner|always|never)$/i.test(x)).sort((a, b) => b.length - a.length)[0];
      if (w) keep.push(w.length >= 6 ? w.slice(0, 4) : w.replace(/(es|s|e)$/, ''));
    });
    const hist = carfax ? carfax.positives || [] : [];
    if (hist.some((h) => /^One owner/.test(h))) keep.push('one owner');
    if (hist.some((h) => /^Clean title/.test(h))) keep.push('clean title');
    return keep.filter(Boolean);
  }

  // Clean HTML codes out of a name (cars imported before this fix still have "&amp;").
  const ENT = { amp: '&', quot: '"', apos: "'", '#39': "'", lt: '<', gt: '>', nbsp: ' ' };
  const unent = (s) => String(s == null ? '' : s).replace(/&(amp;)?(#x?[0-9a-f]+|[a-z]+|#39);/gi, (m, a, k) => (k[0] === '#' ? String.fromCodePoint(k[1] === 'x' || k[1] === 'X' ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10)) : ENT[k.toLowerCase()] ?? m));
  function toFacebook(raw, settings, carfax) {
    const fb = {
      vin: (raw.vin || '').toUpperCase(),
      vehicleType: 'Car/Truck',
      year: raw.year || '',
      make: mapMake(raw.make),
      model: unent(modelLine(raw)),
      mileage: raw.mileage || '',
      price: raw.price || '',
      bodyStyle: mapBody(raw.bodyStyle, raw.model, raw.trim),
      exteriorColor: mapColor(raw.exteriorColor, EXT_RULES),
      interiorColor: mapColor(raw.interiorColor, INT_RULES),
      cleanTitle: !!(carfax && carfax.cleanTitle),
      condition: (settings && settings.condition) || 'Excellent',
      fuelType: mapFuel(raw.fuelType, raw.model, raw.trim),
      transmission: mapTransmission(raw.transmission),
      location: (settings && settings.location) || '',
    };
    fb.description = describe(raw, fb, settings, carfax);
    return fb;
  }

  // ---- dashboard order ----------------------------------------------------
  // Live cars first (Active, then Pending), then ones waiting to post, then Sold.
  // Inside each group: the chosen sort. Items are { l | v: app car, f: Facebook listing }.
  const SORTS = { newest: 'Newest', oldest: 'Oldest', priceLow: 'Price: low to high', priceHigh: 'Price: high to low', clicks: 'Most clicks', milesLow: 'Lowest miles', yearNew: 'Year: newest' };
  function sortItems(list, mode) {
    const car = (it) => it.l || it.v || null;
    const group = (it) => {
      const st = it.f ? it.f.status || 'Active' : '';
      if (st === 'Active') return 0;
      if (st === 'Pending') return 1;
      if (st === 'Sold') return 4;
      const c = car(it);
      return c && (c.status === 'posted' || c.status === 'opened') ? 2 : 3;
    };
    const price = (it) => Number((it.f && it.f.price) || (car(it) && car(it).fb.price) || 0);
    const miles = (it) => Number((car(it) && car(it).fb.mileage) || 0) || Infinity;
    const year = (it) => Number((car(it) && car(it).fb.year) || String((it.f && it.f.title) || '').slice(0, 4)) || 0;
    const when = (it) => {
      const c = car(it);
      const d = it.f && it.f.listedOn ? daysSince(it.f.listedOn) : null;
      return Math.max(d != null ? Date.now() - d * 86400000 : 0, (c && (c.postedAt || c.createdAt)) || 0);
    };
    const by = {
      newest: (a, b) => when(b) - when(a), oldest: (a, b) => when(a) - when(b),
      priceLow: (a, b) => price(a) - price(b), priceHigh: (a, b) => price(b) - price(a),
      clicks: (a, b) => ((b.f && b.f.clicks) || 0) - ((a.f && a.f.clicks) || 0),
      milesLow: (a, b) => miles(a) - miles(b), yearNew: (a, b) => year(b) - year(a),
    }[mode] || ((a, b) => when(b) - when(a));
    return list.map((it, i) => ({ it, i })).sort((x, y) => group(x.it) - group(y.it) || by(x.it, y.it) || x.i - y.i).map((x) => x.it);
  }

  // ---- learning from Dat's own posts ------------------------------------
  // "10/19" -> days since that date (assumes the most recent such date).
  function daysSince(listedOn, now = new Date()) {
    const m = String(listedOn || '').match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/);
    if (!m) return null;
    let y = m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : now.getFullYear();
    let d = new Date(y, +m[1] - 1, +m[2]);
    if (!m[3] && d > now) d = new Date(y - 1, +m[1] - 1, +m[2]);
    return Math.max(1, Math.round((now - d) / 86400000));
  }

  const n2 = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  // Is this Facebook listing the same car? Year and make must match, and the model/trim words
  // must agree: "Accord Hybrid Base" is NOT "Accord Sedan LX" (each has a word the other lacks).
  // A shorter title is OK ("2022 Honda HR-V" for an "HR-V EX-L") when the price is close too.
  const GENERIC = new Set(['base', 'sedan', 'coupe', 'hatchback', 'hatch', 'wagon', 'suv', 'van', 'minivan', 'truck', 'crew', 'cab', 'crewcab', '4d', '2d', '4dr', '2dr', 'car', 'awd', 'fwd', 'rwd', '2wd', '4wd', '4x4', 'cvt', 'automatic', 'manual', 'utility', 'w', 'with', 'and', 'the']);
  // Sedan, hatchback, coupe...: a Civic Sedan is never a Civic Hatchback. (Facebook's own titles can
  // name two, "Hatchback Sedan 4D", so they only clash when none agree.)
  const bodies = (s) => new Set((String(s || '').toLowerCase().match(/\b(sedan|coupe|hatchback|hatch|wagon|convertible)\b/g) || []).map((x) => (x === 'hatch' ? 'hatchback' : x)));
  const words = (s) => String(s || '').toLowerCase().replace(/sport utility/g, ' ').replace(/(\w)-(\w)/g, '$1$2').split(/[^a-z0-9]+/).filter((w) => w && !GENERIC.has(w));
  function sameCar(l, f) {
    // Paired before by Facebook id: still the same post after you change its title.
    if (l && l.fbId && f && f.id && String(l.fbId) === String(f.id)) return true;
    const fb = (l && l.fb) || {};
    const title = String((f && f.title) || '');
    if (!fb.year || !title.startsWith(String(fb.year))) return false;
    const bl = bodies(fb.model).size ? bodies(fb.model) : bodies(fb.bodyStyle), bf = bodies(title);
    if (bl.size && bf.size && ![...bl].some((x) => bf.has(x))) return false;
    const make = words(fb.make);
    let t = words(title.slice(String(fb.year).length));
    if (!make.length || !make.every((w) => t.includes(w))) return false;
    t = t.filter((w) => !make.includes(w));
    const c = words(fb.model).filter((w) => !make.includes(w) && w !== String(fb.year));
    if (!c.length || !t.length || c[0] !== t[0]) return false;
    const cInT = c.every((w) => t.includes(w)), tInC = t.every((w) => c.includes(w));
    if (cInT && tInC) return true;
    if (!cInT && !tInC) return false;
    const pa = Number(fb.price) || 0, pb = Number(f.price) || 0;
    return !pa || !pb || Math.abs(pa - pb) < 3000;
  }

  // Which car each live Facebook post belongs to: one car per post, so two cars with the same name
  // ("2024 Honda Civic Hatchback Sport" twice) are never mixed up. Returns Map(car id -> index in fb).
  function livePairs(cars, fb) {
    const out = new Map();
    const ids = new Set((fb || []).map((f) => f.id && String(f.id)).filter(Boolean));
    const opts = [];
    (fb || []).forEach((f, i) => {
      if ((f.status || 'Active') === 'Sold') return;
      (cars || []).forEach((l) => {
        if (!sameCar(l, f)) return;
        const mine = l.fbId && f.id && String(l.fbId) === String(f.id);
        if (!mine && l.fbId && ids.has(String(l.fbId))) return; // this car has its own post
        const at = l.postedAt || l.sentAt || 0;
        const score = (mine ? 100 : 0) + (f.created && at && Math.abs(f.created - at) < 2 * 3600000 ? 8 : 0)
          + (Number(l.fb.price) && Number(l.fb.price) === Number(f.price) ? 4 : 0) + (l.status === 'posted' ? 2 : 0) - (l.autoSoldAt ? 1 : 0)
          + (at || l.createdAt || 0) / 1e14;
        opts.push({ id: l.id, i, score });
      });
    });
    const used = new Set();
    opts.sort((a, b) => b.score - a.score).forEach((o) => { if (out.has(o.id) || used.has(o.i)) return; out.set(o.id, o.i); used.add(o.i); });
    return out;
  }
  // The VIN in a dealer link (/viewdetails/used/<VIN>/2024-honda-civic), so a car you already have is
  // spotted before anything is opened.
  function vinInUrl(u) {
    const m = String(u || '').split(/[?#]/)[0].split('/').find((x) => /^[A-HJ-NPR-Z0-9]{17}$/i.test(x) && /\d/.test(x));
    return m ? m.toUpperCase() : '';
  }
  // What to say about a car you already have. f = its Facebook post, if any.
  function alreadyHave(l, f) {
    const name = `${l.fb.year} ${l.fb.make} ${l.fb.model}`.replace(/\s+/g, ' ').trim();
    const price = Number((f && f.price) || l.fb.price) ? ` ($${Number((f && f.price) || l.fb.price).toLocaleString('en-US')})` : '';
    if (f && f.status !== 'Sold') return `Already posted: ${name}${price} is live on Facebook${f.listedOn ? ` since ${f.listedOn}` : ''}.`;
    if (f) return `You already have ${name}${price}. Its Facebook post is marked sold.`;
    if (l.status === 'posted') return `Already posted: ${name}${price}.`;
    if (l.status === 'opened') return `${name}${price} is already in the app and was sent to Facebook.`;
    return `${name}${price} is already in the app, not posted yet.`;
  }
  // The live post of this very car, or a live post that could be it and belongs to no other car in the
  // app. Another car's post (its own VIN) is never "the same car", even with the same name.
  function livePostOf(l, cars, fb) {
    const pairs = livePairs((cars || []).some((x) => x.id === l.id) ? cars : [...(cars || []), l], fb);
    return pairs.has(l.id) ? fb[pairs.get(l.id)] : null;
  }
  const carOfPost = (f, cars, fb) => { const i = (fb || []).indexOf(f); const hit = [...livePairs(cars, fb)].find(([, k]) => k === i); return hit ? cars.find((l) => l.id === hit[0]) : null; };
  // A car that was just posted shows as live right away; the next sync brings its Facebook details.
  function justPosted(l) {
    if (!l || l.status !== 'posted' || !l.postedAt || Date.now() - l.postedAt > 3600000) return null;
    const d = new Date(l.postedAt);
    return { title: `${l.fb.year} ${l.fb.make} ${l.fb.model}`.replace(/\s+/g, ' ').trim(), price: l.fb.price, status: 'Active', clicks: 0, created: l.postedAt, listedOn: `${d.getMonth() + 1}/${d.getDate()}`, justPosted: true };
  }

  const fbKey = (f) => `${f.title}|${f.listedOn}`;

  // Your best Facebook posts by clicks per day, whose text we know (read from
  // Facebook, or the app's own copy), plus descriptions you rewrote yourself.
  // ---------- performance: clicks per day, trend, slow cars, busy hours ----------
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const dayMs = 86400000;
  const daysBetween = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / dayMs);
  // f.hist = [["2026-11-01", 12], ["2026-11-02", 15], ...] (total clicks seen each day)
  function addClicks(f, now = new Date()) {
    const k = dayKey(now);
    const h = (f.hist || []).filter((x) => Array.isArray(x) && x[0] !== k);
    h.push([k, Number(f.clicks) || 0]);
    f.hist = h.slice(-45);
    if (!f.firstSeen) f.firstSeen = (f.hist[0] && f.hist[0][0]) || k;
    return f;
  }
  // Days the post has been up: Facebook's "listed" date when known, else the first day we saw it.
  function daysUp(f, now = new Date()) {
    const d = daysSince(f.listedOn, now);
    if (d) return d;
    return f.firstSeen ? Math.max(1, daysBetween(f.firstSeen, dayKey(now)) + 1) : 1;
  }
  // Clicks per day over the last `span` days (from the click history), or overall.
  function clicksPerDay(f, span = 7, now = new Date()) {
    const h = f.hist || [];
    const today = dayKey(now);
    const old = [...h].reverse().find((x) => daysBetween(x[0], today) >= Math.min(span, daysUp(f, now) - 1) && daysBetween(x[0], today) > 0);
    if (old) { const d = daysBetween(old[0], today); return Math.max(0, ((Number(f.clicks) || 0) - old[1]) / d); }
    return (Number(f.clicks) || 0) / daysUp(f, now);
  }
  // Clicks per day since a date (for "did the new first photo help?").
  function clicksPerDaySince(f, since, now = new Date()) {
    const h = f.hist || [];
    const start = h.find((x) => x[0] >= since);
    if (!start) return null;
    const d = daysBetween(start[0], dayKey(now));
    return d >= 1 ? Math.max(0, ((Number(f.clicks) || 0) - start[1]) / d) : null;
  }
  // Clicks per day in the days before a date.
  function clicksPerDayBefore(f, before, span = 7) {
    const h = (f.hist || []).filter((x) => x[0] <= before);
    if (h.length < 2) return null;
    const end = h[h.length - 1], start = [...h].reverse().find((x) => daysBetween(x[0], end[0]) >= span) || h[0];
    const d = daysBetween(start[0], end[0]);
    return d >= 1 ? Math.max(0, (end[1] - start[1]) / d) : null;
  }
  // Annotate live posts: cpd (clicks/day, last 7 days), trend (up/down/flat), slow (well below your average after 5+ days).
  function annotatePerformance(list, now = new Date()) {
    const live = list.filter((f) => (f.status || 'Active') === 'Active' && /^\d{4}\s/.test(f.title || ''));
    for (const f of live) {
      f.days = daysUp(f, now);
      f.cpd = +clicksPerDay(f, 7, now).toFixed(1);
      const recent = clicksPerDay(f, 3, now);
      const before = clicksPerDayBefore(f, dayKey(new Date(now - 3 * dayMs)), 4);
      f.trend = before == null || f.days < 5 ? '' : recent > before * 1.3 + 0.3 ? 'up' : recent < before * 0.7 - 0.3 ? 'down' : 'flat';
    }
    const settled = live.filter((f) => f.days >= 3).map((f) => f.cpd).sort((a, b) => a - b);
    const median = settled.length ? settled[Math.floor(settled.length / 2)] : 0;
    for (const f of list) f.slow = !!(live.includes(f) && f.days >= 5 && median > 0 && f.cpd < Math.max(0.5, median * 0.5));
    return { median };
  }
  // Busy Marketplace hours: weekday evenings 5 to 9pm, weekends 10am to 8pm (your computer's time).
  function isBusyTime(d = new Date()) {
    const day = d.getDay(), h = d.getHours();
    return day === 0 || day === 6 ? h >= 10 && h < 20 : h >= 17 && h < 21;
  }
  function nextBusyStart(d = new Date()) {
    if (isBusyTime(d)) return d.getTime();
    const t = new Date(d);
    for (let i = 0; i < 8 * 24; i++) {
      t.setMinutes(0, 0, 0);
      t.setHours(t.getHours() + 1);
      if (isBusyTime(t)) return t.getTime() + Math.floor(Math.random() * 20) * 60000;
    }
    return d.getTime();
  }

  function learningSet(listings, fbListings, excludeId, fbDesc = {}) {
    listings = listings || [];
    const me = listings.find((l) => l.id === excludeId);
    const winners = [];
    for (const f of fbListings || []) {
      if (!(f.clicks > 0)) continue;
      if (me && me.fb && sameCar(me, f)) continue; // never learn from the car being written
      const appCar = listings.find((l) => l.id !== excludeId && l.fb && l.fb.description && sameCar(l, f));
      const text = (fbDesc[fbKey(f)] && fbDesc[fbKey(f)].text) || (appCar && appCar.fb.description) || '';
      if (text.length < 40) continue;
      const days = daysSince(f.listedOn) || (f.firstSeen ? daysUp(f) : 7);
      // Rank by clicks per day (the click history when there is one), with 3 extra days so a day-old post can't win on a lucky start.
      const perDay = f.cpd != null ? f.cpd : f.clicks / days;
      winners.push({ title: f.title, clicks: f.clicks, perDay: +perDay.toFixed(1), score: f.cpd != null ? f.cpd * days / (days + 3) : f.clicks / (days + 3), text });
    }
    winners.sort((a, b) => b.score - a.score);
    const edits = listings
      .filter((l) => l.id !== excludeId && l.descBy === 'edited' && l.fb && l.fb.description)
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
      .slice(0, 3)
      .map((l) => l.fb.description);
    return { winners: winners.slice(0, 3), edits };
  }

  // Which Facebook posts are worth reading next (top by clicks per day, text unknown or stale).
  function postsToLearnFrom(fbListings, fbDesc = {}, n = 3) {
    const fresh = (f) => fbDesc[fbKey(f)] && Date.now() - fbDesc[fbKey(f)].at < 14 * 86400000;
    return (fbListings || [])
      .filter((f) => f.clicks > 0)
      .map((f) => ({ f, score: f.clicks / ((daysSince(f.listedOn) || 7) + 3) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, n)
      .map((x) => x.f)
      .filter((f) => !fresh(f));
  }

  // ---- cars with no dealer page yet --------------------------------------
  // Free VIN lookup from NHTSA (the US government's vehicle database): year, make, model, trim,
  // drive, body, fuel, transmission, engine. Works from the PC app and the phone.
  const KEEP_CAPS = /^(BMW|GMC|MINI|RAM|FIAT|KIA|AMC)$/;
  const nameCase = (s) => String(s || '').trim().toLowerCase().replace(/(^|[\s-])([a-z])/g, (m, a, b) => a + b.toUpperCase())
    .split(' ').map((w) => (KEEP_CAPS.test(w.toUpperCase()) && w.length <= 4 ? (w.toUpperCase() === 'KIA' || w.toUpperCase() === 'FIAT' ? w : w.toUpperCase()) : w)).join(' ');
  const AWD_BRANDS = /^(honda|acura|toyota|lexus|subaru|hyundai|kia|genesis|mazda|nissan|infiniti|mitsubishi|volvo|volkswagen|audi|bmw|mercedes-benz|mini|porsche|tesla|lincoln|cadillac|buick|land rover|jaguar|alfa romeo)$/i;
  function cleanVin(v) { return String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/[IOQ]/g, (c) => ({ I: '1', O: '0', Q: '0' })[c]); }
  async function decodeVin(vinIn) {
    const vin = cleanVin(vinIn);
    if (vin.length !== 17) throw new Error('A VIN has 17 characters');
    const r = await fetch(`https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/${vin}?format=json`);
    if (!r.ok) throw new Error('The VIN lookup is not answering right now');
    const x = ((await r.json()).Results || [])[0] || {};
    if (!x.Make || !x.ModelYear) throw new Error("That VIN didn't match a vehicle. Check it and try again.");
    const make = nameCase(x.Make).replace(/^Mercedes Benz$/i, 'Mercedes-Benz');
    const body = String(x.BodyClass || '');
    const truck = /pickup|truck/i.test(body);
    const dt = String(x.DriveType || '');
    const drive = /AWD|all[\s-]?wheel/i.test(dt) ? 'AWD'
      : /4WD|4x4|4-wheel/i.test(dt) ? (AWD_BRANDS.test(make) && !truck ? 'AWD' : '4WD')
      : dt ? '2WD' : '';
    const el = String(x.ElectrificationLevel || '');
    const fuel = /BEV|battery electric/i.test(el) ? 'Electric' : /PHEV|plug-in/i.test(el) ? 'Plug-in hybrid' : /HEV|hybrid/i.test(el) ? 'Hybrid'
      : /diesel/i.test(x.FuelTypePrimary || '') ? 'Diesel' : /electric/i.test(x.FuelTypePrimary || '') ? 'Electric' : x.FuelTypePrimary ? 'Gasoline' : '';
    const bodyStyle = /SUV|sport utility|multipurpose/i.test(body) ? 'SUV' : /minivan/i.test(body) ? 'Minivan' : truck ? 'Truck'
      : /convertible/i.test(body) ? 'Convertible' : /coupe/i.test(body) ? 'Coupe' : /hatchback/i.test(body) ? 'Hatchback'
      : /wagon/i.test(body) ? 'Wagon' : /sedan/i.test(body) ? 'Sedan' : /van/i.test(body) ? 'Van' : '';
    const liters = parseFloat(x.DisplacementL);
    return {
      vin, year: +x.ModelYear || '', make, model: String(x.Model || '').trim(), trim: String(x.Trim || x.Series || '').trim(),
      drive, bodyStyle, fuelType: fuel, doors: +x.Doors || '',
      transmission: /manual/i.test(x.TransmissionStyle || '') ? 'Manual' : 'Automatic',
      engine: liters ? `${liters.toFixed(1)}L${x.EngineCylinders ? ' ' + x.EngineCylinders + '-cylinder' : ''}` : '',
    };
  }
  // A car record from what you typed (and the VIN lookup), shaped like a dealer-page import.
  function manualRaw(m) {
    const num = (v) => +String(v || '').replace(/[^\d]/g, '') || '';
    return {
      sourceUrl: '', site: '', manual: true,
      vin: cleanVin(m.vin), stock: String(m.stock || '').trim(),
      year: num(m.year), make: String(m.make || '').trim(), model: String(m.model || '').trim(), trim: String(m.trim || '').trim(),
      drive: m.drive || '', bodyStyle: m.bodyStyle || '', fuelType: m.fuelType || '', transmission: m.transmission || '', engine: m.engine || '',
      doors: m.doors || '', mileage: num(m.mileage), price: num(m.price),
      exteriorColor: String(m.exteriorColor || '').trim(), interiorColor: String(m.interiorColor || '').trim(),
      condition: 'Used', certified: '', features: [], images: [], name: '', headline: '',
    };
  }

  // Change the saved car list safely: every page and the background take turns (a lock shared by
  // all of them), and each change is made on the newest list, so two saves at once can't undo each other.
  // fn(list) edits the list in place, returns a new list, or returns false to save nothing.
  async function editListings(fn, by) {
    const run = async () => {
      const { listings = [] } = await chrome.storage.local.get('listings');
      const r = await fn(listings);
      if (r === false) return listings;
      const out = Array.isArray(r) ? r : listings;
      await chrome.storage.local.set(by ? { listings: out, listingsBy: by } : { listings: out });
      return out;
    };
    const locks = typeof navigator !== 'undefined' && navigator.locks;
    return locks ? locks.request('lh-listings', run) : run();
  }
  // Each car on its own: apply fn(car) to the cars with these ids.
  const editCars = (ids, fn, by) => editListings((ls) => { let n = 0; ls.forEach((l) => { if (ids.includes(l.id) && fn(l) !== false) n++; }); return n ? ls : false; }, by);

  // The groups a post is in, counted the same way everywhere (card and group picker):
  // a check on Facebook made after the car was posted is the truth; before that, add the
  // groups ticked on Facebook's form when it was posted.
  // What to change on a live Facebook post so it matches the car in the app. Year and Make only
  // when they differ from the live title (changing them can clear Facebook's Model box).
  function detailsFor(l, f, { description = true } = {}) {
    const fb = (l && l.fb) || {};
    const title = String((f && f.title) || '').toLowerCase();
    const fields = {};
    const head = `${fb.year} ${fb.make}`.toLowerCase();
    if (fb.year && fb.make && !title.startsWith(head)) { fields.year = fb.year; fields.make = fb.make; }
    ['model', 'mileage', 'price', 'bodyStyle', 'exteriorColor', 'interiorColor', 'condition', 'fuelType', 'transmission'].forEach((k) => { if (fb[k] !== '' && fb[k] != null) fields[k] = fb[k]; });
    if (fb.cleanTitle != null) fields.cleanTitle = !!fb.cleanTitle;
    if (description && fb.description) fields.description = fb.description;
    return { fields, newTitle: `${fb.year} ${fb.make} ${fb.model}`.replace(/\s+/g, ' ').trim() };
  }

  function groupsIn(f, l) {
    const fb = (f && f.groups) || [];
    const atPost = (l && l.groupsAtPost) || [];
    const checkedAfterPost = f && f.groupsCheckedAt && (!l || !l.postedAt || f.groupsCheckedAt > l.postedAt);
    const all = checkedAfterPost ? fb : [...fb, ...atPost];
    const seen = new Set();
    return all.filter((n) => { const k = String(n || '').toLowerCase().replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); if (!k || seen.has(k)) return false; seen.add(k); return true; });
  }
  global.LHShared = { livePostOf, carOfPost, vinInUrl, alreadyHave, livePairs, justPosted, KEY_FEATURES, carName, featuresLeftOut, extraFeature, detailsFor, groupsIn, unent, editListings, editCars, decodeVin, manualRaw, cleanVin, dayKey, addClicks, daysUp, clicksPerDay, clicksPerDaySince, clicksPerDayBefore, annotatePerformance, isBusyTime, nextBusyStart, sameCar, highlightList, sortItems, SORTS, willCertifyInfo, keyFeatures, mustKeep, standouts, milesInfo, learningSet, postsToLearnFrom, fbKey, daysSince, FB, DEFAULT_SETTINGS, toFacebook, describe, topFeatures, parseCarfax, factsFor, milesNote, firstSaleDate, certifiedInfo, certifiedSentence, mapColor, mapBody, mapFuel, mapMake, modelLine, EXT_RULES, INT_RULES };
  if (typeof module !== 'undefined') module.exports = global.LHShared;
})(typeof window !== 'undefined' ? window : globalThis);
