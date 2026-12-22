/* Made-up businesses for showing the designs. Photos: Pexels. */
window.RTSamples = (function () {
  function p(n, alt, pos) { return { url: '../page/samples/' + n + '.webp', alt: alt, pos: pos }; }
  var quote = [{ text: 'A real customer\u2019s words go here, just as they said them and with their permission.', name: 'Customer\u2019s name', ok: true }];
  var tel = { kind: 'Phone', value: '(555) 555-0100', url: 'tel:+15555550100' };
  return {
    calm: {
      template: 'calm', name: 'Stillwater Massage', person: 'Your name', area: 'Your town', headline: 'An hour of quiet, and a body that feels better after.',
      settings: { font: 'quiet', brand: '#4F6457', words: { services: 'Treatments', story: 'Hello, and welcome', faq: 'Before your first visit' } },
      intro: 'Massage for tight shoulders, sore backs and people who rarely stop.', action: { label: 'Book a visit', url: 'https://example.com' },
      hero: p('calm-1', 'A treatment table with a rolled towel, a candle and dried flowers', '50% 80%'),
      services: [{ title: 'Relaxing massage', description: 'Slow and gentle, from head to toe. 60 minutes.', photo: p('calm-2', 'A rolled white towel beside a candle') }, { title: 'Deep massage', description: 'Firm pressure where you are holding the most tension. 75 minutes.', photo: p('calm-3', 'Two treatment tables in a softly lit white room') }, { title: 'Neck and shoulders', description: 'For desk workers and new parents. 30 minutes.', photo: p('calm-4', 'A treatment table in front of wooden blinds') }],
      story: 'I started this practice after years of ignoring my own sore back.\nI keep the schedule light, so nobody is rushed. You get the whole hour, a warm room and someone who listens first.', portrait: p('calm-3', 'The treatment room', '50% 90%'),
      facts: [{ text: 'Open evenings' }, { text: 'Free parking' }, { text: 'New clients welcome' }],
      steps: [{ title: 'Pick a time', text: 'Book online or call. It takes about two minutes.' }, { title: 'Tell me what hurts', text: 'We talk for a few minutes before we start.' }, { title: 'Rest', text: 'Stay for a cup of tea. There is no rush to leave.' }],
      faqs: [{ q: 'What should I wear?', a: 'Whatever you like. You will be covered by a sheet the whole time.' }, { q: 'What if I need to cancel?', a: 'Please tell me the day before, and there is no charge.' }, { q: 'Can I talk, or should I be quiet?', a: 'Either is fine. It is your hour.' }],
      gallery: [p('calm-2', 'A rolled white towel beside a candle'), p('calm-1', 'The treatment table by candlelight'), p('calm-4', 'A treatment table in front of wooden blinds')], quotes: quote, closing: 'Give yourself the hour.',
      contacts: [tel, { kind: 'Email', value: 'hello@example.com', url: 'mailto:hello@example.com' }], hours: [{ day: 'Tuesday to Friday', time: '10 to 7' }, { day: 'Saturday', time: '9 to 3' }]
    },
    steady: {
      template: 'steady', name: 'Tall Pine Carpentry', person: 'Your name', area: 'Your town and the towns nearby', headline: 'Decks, floors and framing, built to last.',
      settings: { font: 'strong', brand: '#A8431F', order: ['contact', 'services', 'gallery', 'story', 'quotes'], words: { services: 'What we build', contact: 'Call us', gallery: 'Recent jobs', story: 'Who you are hiring' } },
      intro: 'We show up when we say we will, and we clean up before we leave.', action: { label: 'Get a free quote', url: 'https://example.com' },
      hero: p('steady-1', 'A carpenter sitting on a new roof frame among tall trees', '50% 60%'),
      services: [{ title: 'Decks', description: 'New decks, repairs and railings.', photo: p('steady-2', 'A carpenter fitting deck boards around a tree') }, { title: 'Framing', description: 'Additions, garages and cabins.', photo: p('steady-3', 'A carpenter working on top of a wooden frame', '50% 70%') }, { title: 'Floors', description: 'Hardwood and laminate, laid and finished.', photo: p('steady-5', 'A worker laying a dark wood floor') }],
      story: 'I learned this trade from my father, on jobs all over the county.\nThe person who gives you the price is the person who does the work.', portrait: p('steady-6', 'A carpenter drilling a deck board', '60% 50%'),
      facts: [{ text: 'Free quotes' }, { text: 'Written prices' }, { text: 'We answer the phone' }],
      steps: [{ title: 'Call or write', text: 'Tell us what you have in mind.' }, { title: 'We come and measure', text: 'You get a written price within two days.' }, { title: 'We build it', text: 'You know the start date, and who will be there.' }],
      faqs: [{ q: 'How soon can you start?', a: 'It depends on the season. We tell you a real date when we give you the price.' }, { q: 'Do you do small jobs?', a: 'Yes. A broken step matters as much as a new deck.' }, { q: 'How do I pay?', a: 'Part when we start, and the rest when you are happy with it.' }],
      gallery: [p('steady-2', 'Deck boards fitted around a tree'), p('steady-4', 'Cutting a board with a circular saw'), p('steady-5', 'A dark wood floor going down'), p('steady-6', 'Drilling a deck board')], quotes: quote, closing: 'Tell us about your project.',
      contacts: [tel, { kind: 'Email', value: 'jobs@example.com', url: 'mailto:jobs@example.com' }], hours: [{ day: 'Monday to Friday', time: '7 to 5' }, { day: 'Saturday', time: 'By appointment' }]
    },
    shelf: {
      template: 'shelf', name: 'Two Hands Pottery', person: 'Your name', area: 'Made in your town, shipped anywhere', headline: 'Bowls and mugs made to be used every day.',
      settings: { font: 'lively', brand: '#3E4B57', order: ['gallery', 'services', 'story', 'quotes', 'contact'], words: { services: 'What I make', gallery: 'From the shelf', story: 'Who made your mug' } },
      intro: 'Thrown, glazed and fired by one person in a small studio.', action: { label: 'See what is ready', url: 'https://example.com' },
      hero: p('shelf-1', 'Rows of handmade mugs with dark bases', '50% 60%'),
      services: [{ title: 'Mugs', description: 'Made to fit your hand. From $32.', photo: p('shelf-1', 'Handmade mugs on a shelf') }, { title: 'Bowls', description: 'For soup, cereal and second helpings. From $38.', photo: p('shelf-2', 'White handmade bowls on a table') }, { title: 'Table sets', description: 'Made to order in about six weeks.', photo: p('shelf-5', 'Shelves filled with finished plates and bowls') }, { title: 'Classes', description: 'Saturday mornings. Clay and coffee included.', photo: p('shelf-4', 'A bowl on a work table in the studio', '50% 80%') }],
      story: 'I made my first bowl in a night class, and it leaked.\nI kept going. Now I make about forty pieces a week, and every one gets used in my own kitchen before I sell it.', portrait: p('shelf-6', 'Shelves of pottery and string in the studio'),
      facts: [{ text: 'Safe in the dishwasher' }, { text: 'Free local pickup' }, { text: 'Broken in the mail? I replace it' }],
      steps: [{ title: 'Choose a piece', text: 'Or tell me what you are looking for.' }, { title: 'I make it or pack it', text: 'Finished pieces leave within three days.' }, { title: 'Use it', text: 'Please do not save it for guests.' }],
      faqs: [{ q: 'Can I order a certain color?', a: 'Yes. There are four glazes, and I am happy to send photos.' }, { q: 'Do you ship?', a: 'Yes, anywhere in the country.' }],
      gallery: [p('shelf-3', 'Stacked white bowls'), p('shelf-2', 'Bowls drying on a table'), p('shelf-5', 'Shelves of finished work'), p('shelf-4', 'A bowl on the work table', '50% 80%'), p('shelf-6', 'Pottery and string on wooden shelves')], quotes: quote, closing: 'Find your new favorite mug.',
      contacts: [{ kind: 'Email', value: 'studio@example.com', url: 'mailto:studio@example.com' }], hours: [{ day: 'Saturday', time: '9 to 2' }]
    }
  };
})();
