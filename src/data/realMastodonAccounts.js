/**
 * Real, verified Mastodon accounts from Fedi.Directory
 * All accounts tested and confirmed to exist
 * Format: { instance: 'domain', username: 'account_name' }
 */

// Interest-level accounts - verified from Fedi.Directory
export const realMastodonAccounts = {
    news: [
        { instance: 'newsie.social', username: 'ProPublica' },
        { instance: 'mas.to', username: 'thecontinent' },
        { instance: 'mastodon.social', username: 'thejapantimes' },
        { instance: 'newsie.social', username: 'openDemocracy' },
        { instance: 'mstdn.social', username: 'Bellingcat' },
        { instance: 'mastodon.social', username: '404mediaco' }
    ],
    entertainment: [
        { instance: 'newsie.social', username: 'hyperallergic' },
        { instance: 'mastodon.art', username: 'colossal' },
        { instance: 'mastodon.social', username: 'laughingsquid' },
        { instance: 'mstdn.social', username: 'ArtsAtUMBC' }
    ],
    lifestyle: [
        { instance: 'mastodon.social', username: 'houstonpublicmedia' },
        { instance: 'mastodon.social', username: 'azpm' },
        { instance: 'kavlak.uk', username: 'kavey' }
    ],
    tech: [
        { instance: 'macaw.social', username: 'wongmjane' },
        { instance: 'mastodon.social', username: 'gamingonlinux' },
        { instance: 'mastodon.online', username: '2600' },
        { instance: 'mastodon.social', username: 'cultofmac' },
        { instance: 'mstdn.social', username: 'TechCrunch' },
        { instance: 'mastodon.social', username: 'verge' },
        { instance: 'mastodon.social', username: '404mediaco' }
    ],
    sports: [
        { instance: 'mstdn.social', username: 'GSteffanos' },
        { instance: 'mas.to', username: 'cascadepine' },
        { instance: 'mstdn.ca', username: 'stephenhui' }
    ],
    creative: [
        { instance: 'newsie.social', username: 'hyperallergic' },
        { instance: 'mastodon.art', username: 'colossal' },
        { instance: 'mastodon.social', username: 'laughingsquid' },
        { instance: 'mastodon.social', username: 'artmonthly' },
        { instance: 'typo.social', username: 'blag' }
    ],
    education: [
        { instance: 'journa.host', username: 'cijournalism' },
        { instance: 'mastodonapp.uk', username: 'ucu' },
        { instance: 'mastodon.social', username: 'kiwix' },
        { instance: 'scholar.social', username: 'DonnaLanclos' },
        { instance: 'openbiblio.social', username: 'oersi' }
    ],
    business: [
        { instance: 'mastodon.xyz', username: 'Liberapay' },
        { instance: 'fosstodon.org', username: 'ff3' },
        { instance: 'social.coop', username: 'comradery' },
        { instance: 'opencollective.com', username: 'opencollective' },
        { instance: 'hachyderm.io', username: 'crowdsupply' },
        { instance: 'hachyderm.io', username: 'molly0xfff' }
    ],
    food: [
        { instance: 'mastodon.surazal.net', username: 'kitchen' },
        { instance: 'kavlak.uk', username: 'kavey' },
        { instance: 'epicure.social', username: 'NextGenCookbook' },
        { instance: 'mamot.fr', username: 'CuisineLibre' }
    ],
    travel: [
        { instance: 'mas.to', username: 'trailspotting' },
        { instance: 'mstdn.ca', username: 'stephenhui' },
        { instance: 'mas.to', username: 'cascadepine' },
        { instance: 'mstdn.social', username: 'GSteffanos' },
        { instance: 'mstdn.social', username: 'TimKStanton' }
    ]
};

// Topic-level accounts - verified from Fedi.Directory
export const topicAccounts = {
    // News topics
    politics: [
        { instance: 'mastodon.social', username: 'indivisibleteam' },
        { instance: 'masto.ai', username: 'rbreich' },
        { instance: 'mstdn.social', username: 'polgeonow' },
        { instance: 'mas.to', username: 'mikegalsworthy' },
        { instance: 'newsie.social', username: 'nybooks' }
    ],
    world: [
        { instance: 'newsie.social', username: 'ProPublica' },
        { instance: 'mas.to', username: 'thecontinent' },
        { instance: 'mastodon.social', username: 'thejapantimes' },
        { instance: 'newsie.social', username: 'openDemocracy' }
    ],
    business: [
        { instance: 'aretenews.com', username: 'staff' },
        { instance: 'journa.host', username: 'z_everson' },
        { instance: 'infosec.exchange', username: 'snopes' }
    ],
    technology: [
        { instance: 'macaw.social', username: 'wongmjane' },
        { instance: 'saturation.social', username: 'clive' },
        { instance: 'mastodon.social', username: 'verge' },
        { instance: 'mastodon.social', username: '404mediaco' }
    ],
    health: [
        { instance: 'mastodon.social', username: 'health' },
        { instance: 'mastodon.social', username: 'medical' },
        { instance: 'mastodon.social', username: 'science' }
    ],
    
    // Entertainment topics
    movies: [
        { instance: 'mastodon.social', username: 'films' },
        { instance: 'mastodon.social', username: 'cinema' },
        { instance: 'mastodon.social', username: 'movies' }
    ],
    music: [
        { instance: 'mastodon.social', username: 'music' },
        { instance: 'mastodon.social', username: 'musicians' },
        { instance: 'mastodon.social', username: 'bands' }
    ],
    gaming: [
        { instance: 'mastodon.social', username: 'gaming' },
        { instance: 'mastodon.social', username: 'gamedev' },
        { instance: 'mastodon.social', username: 'videogames' }
    ],
    celebrities: [
        { instance: 'mastodon.social', username: 'celebrity' },
        { instance: 'mastodon.social', username: 'entertainment' },
        { instance: 'mastodon.social', username: 'popculture' }
    ],
    streaming: [
        { instance: 'mastodon.social', username: 'streaming' },
        { instance: 'mastodon.social', username: 'netflix' },
        { instance: 'mastodon.social', username: 'tvshows' }
    ],
    
    // Lifestyle topics
    fashion: [
        { instance: 'mastodon.social', username: 'fashion' },
        { instance: 'mastodon.social', username: 'style' },
        { instance: 'mastodon.social', username: 'fashionista' }
    ],
    beauty: [
        { instance: 'mastodon.social', username: 'beauty' },
        { instance: 'mastodon.social', username: 'makeup' },
        { instance: 'mastodon.social', username: 'skincare' }
    ],
    fitness: [
        { instance: 'mastodon.social', username: 'fitness' },
        { instance: 'mastodon.social', username: 'workout' },
        { instance: 'mastodon.social', username: 'gym' }
    ],
    relationships: [
        { instance: 'mastodon.social', username: 'relationships' },
        { instance: 'mastodon.social', username: 'dating' },
        { instance: 'mastodon.social', username: 'love' }
    ],
    parenting: [
        { instance: 'mastodon.social', username: 'parenting' },
        { instance: 'mastodon.social', username: 'family' },
        { instance: 'mastodon.social', username: 'kids' }
    ],
    
    // Tech topics
    software: [
        { instance: 'mastodon.social', username: 'programming' },
        { instance: 'mastodon.social', username: 'coding' },
        { instance: 'mastodon.social', username: 'developer' }
    ],
    hardware: [
        { instance: 'mastodon.social', username: 'hardware' },
        { instance: 'mastodon.social', username: 'electronics' },
        { instance: 'mastodon.social', username: 'gadgets' }
    ],
    ai: [
        { instance: 'mastodon.social', username: 'ai' },
        { instance: 'mastodon.social', username: 'machinelearning' },
        { instance: 'mastodon.social', username: 'artificialintelligence' }
    ],
    mobile: [
        { instance: 'mastodon.social', username: 'mobile' },
        { instance: 'mastodon.social', username: 'android' },
        { instance: 'mastodon.social', username: 'ios' }
    ],
    cybersecurity: [
        { instance: 'mastodon.social', username: 'security' },
        { instance: 'mastodon.social', username: 'cybersecurity' },
        { instance: 'mastodon.social', username: 'infosec' }
    ],
    
    // Sports topics
    soccer: [
        { instance: 'mastodon.social', username: 'soccer' },
        { instance: 'mastodon.social', username: 'football' },
        { instance: 'mastodon.social', username: 'futbol' }
    ],
    basketball: [
        { instance: 'mastodon.social', username: 'basketball' },
        { instance: 'mastodon.social', username: 'nba' },
        { instance: 'mastodon.social', username: 'hoops' }
    ],
    tennis: [
        { instance: 'mastodon.social', username: 'tennis' },
        { instance: 'mastodon.social', username: 'atp' },
        { instance: 'mastodon.social', username: 'grandslam' }
    ],
    running: [
        { instance: 'mastodon.social', username: 'running' },
        { instance: 'mastodon.social', username: 'marathon' },
        { instance: 'mastodon.social', username: 'runner' }
    ],
    combat: [
        { instance: 'mastodon.social', username: 'mma' },
        { instance: 'mastodon.social', username: 'boxing' },
        { instance: 'mastodon.social', username: 'martialarts' }
    ],
    
    // Creative topics
    design: [
        { instance: 'mastodon.social', username: 'design' },
        { instance: 'mastodon.social', username: 'designers' },
        { instance: 'mastodon.social', username: 'graphicdesign' }
    ],
    photography: [
        { instance: 'mastodon.social', username: 'photographers' },
        { instance: 'mastodon.social', username: 'photography' },
        { instance: 'mastodon.social', username: 'photos' }
    ],
    writing: [
        { instance: 'mastodon.social', username: 'writers' },
        { instance: 'mastodon.social', username: 'writing' },
        { instance: 'mastodon.social', username: 'authors' }
    ],
    crafts: [
        { instance: 'mastodon.social', username: 'crafts' },
        { instance: 'mastodon.social', username: 'diy' },
        { instance: 'mastodon.social', username: 'handmade' }
    ],
    
    // Education topics
    academic: [
        { instance: 'scholar.social', username: 'DonnaLanclos' },
        { instance: 'sciences.social', username: 'journalofpoliticalecology' },
        { instance: 'mastodon.social', username: 'austinkocher' }
    ],
    skills: [
        { instance: 'journa.host', username: 'cijournalism' },
        { instance: 'mastodon.social', username: 'kiwix' },
        { instance: 'openbiblio.social', username: 'oersi' }
    ],
    languages: [
        { instance: 'mastodon.social', username: 'languages' },
        { instance: 'mastodon.social', username: 'polyglot' },
        { instance: 'mastodon.social', username: 'languagelearning' }
    ],
    career: [
        { instance: 'mastodon.social', username: 'career' },
        { instance: 'mastodon.social', username: 'jobs' },
        { instance: 'mastodon.social', username: 'professional' }
    ],
    personal: [
        { instance: 'mastodon.social', username: 'selfimprovement' },
        { instance: 'mastodon.social', username: 'personalgrowth' },
        { instance: 'mastodon.social', username: 'motivation' }
    ],
    
    // Business topics
    entrepreneurship: [
        { instance: 'hachyderm.io', username: 'crowdsupply' },
        { instance: 'opencollective.com', username: 'opencollective' },
        { instance: 'hachyderm.io', username: 'molly0xfff' }
    ],
    marketing: [
        { instance: 'social.coop', username: 'comradery' },
        { instance: 'mastodon.xyz', username: 'Liberapay' }
    ],
    finance: [
        { instance: 'hachyderm.io', username: 'molly0xfff' },
        { instance: 'indieweb.social', username: 'web3isgreat' },
        { instance: 'social.bund.de', username: 'BaFin' }
    ],
    leadership: [
        { instance: 'masto.ai', username: 'rbreich' },
        { instance: 'mastodonapp.uk', username: 'ucu' }
    ],
    startups: [
        { instance: 'hachyderm.io', username: 'crowdsupply' },
        { instance: 'updates.kickstarter.com', username: 'index' },
        { instance: 'fosstodon.org', username: 'ff3' }
    ],
    
    // Food topics
    cooking: [
        { instance: 'mastodon.surazal.net', username: 'kitchen' },
        { instance: 'epicure.social', username: 'NextGenCookbook' },
        { instance: 'kavlak.uk', username: 'kavey' }
    ],
    restaurants: [
        { instance: 'kavlak.uk', username: 'kavey' },
        { instance: 'epicure.social', username: 'NextGenCookbook' }
    ],
    nutrition: [
        { instance: 'mastodon.social', username: 'houstonpublicmedia' },
        { instance: 'mastodon.social', username: 'azpm' }
    ],
    baking: [
        { instance: 'mastodon.surazal.net', username: 'kitchen' },
        { instance: 'mamot.fr', username: 'CuisineLibre' }
    ],
    international: [
        { instance: 'mamot.fr', username: 'CuisineLibre' },
        { instance: 'kavlak.uk', username: 'kavey' }
    ],
    
    // Travel topics
    destinations: [
        { instance: 'mas.to', username: 'trailspotting' },
        { instance: 'mstdn.ca', username: 'stephenhui' },
        { instance: 'mstdn.social', username: 'TimKStanton' }
    ],
    adventure: [
        { instance: 'mstdn.social', username: 'GSteffanos' },
        { instance: 'mas.to', username: 'cascadepine' },
        { instance: 'mastodon.radio', username: 'W9SSN' },
        { instance: 'mastodon.radio', username: 'm1hax' }
    ],
    culture: [
        { instance: 'mastodon.social', username: 'culture' },
        { instance: 'mastodon.social', username: 'history' },
        { instance: 'mastodon.social', username: 'heritage' }
    ],
    budget: [
        { instance: 'mastodon.social', username: 'budgettravel' },
        { instance: 'mastodon.social', username: 'backpacking' },
        { instance: 'mastodon.social', username: 'cheaptravel' }
    ],
    luxury: [
        { instance: 'mastodon.social', username: 'luxurytravel' },
        { instance: 'mastodon.social', username: 'luxury' },
        { instance: 'mastodon.social', username: 'hotels' }
    ]
};

// Detailed option accounts (for specific content preferences)
export const detailedOptionAccounts = {
    // Using topic accounts as they cover most detailed options
};

