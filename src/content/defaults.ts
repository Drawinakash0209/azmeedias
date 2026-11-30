/**
 * Everything the admin can edit (/admin), with the site's original wording as the defaults.
 *
 * Saved content is merged over these defaults when the page loads (see ./merge.ts), so a field
 * added here later simply shows its default until someone edits it.
 *
 * Images: either the name of a built-in photograph in /public/images (e.g. 'bridal-veil', which
 * serves bridal-veil-800.webp and bridal-veil-1600.webp), or the full URL of an uploaded image.
 *
 * Headings are lists of lines: each entry is shown on its own line.
 */

export type Photo = { image: string; alt: string; position?: string }

export type Collection = Photo & {
  name: string
  text: string
  /** Pre-selects this option in the appointment form */
  enquiry: string
}

/**
 * A video: either a file (`src`) or a YouTube video (`youtube`, the id from the link).
 * Leave both empty to show a "coming soon" placeholder.
 */
export type Video = {
  title: string
  /** Still image shown before playing. YouTube videos fall back to their own thumbnail. */
  poster?: string
  src?: string
  youtube?: string
  /** Phone-shaped (9:16) video, e.g. a customer review or a YouTube Short */
  vertical?: boolean
}

/** A customer review: text, or a video. */
export type Review = { kind: 'text' | 'video'; name: string; role: string; quote?: string; video?: Video }

export type ApproachRow = Photo & { label: string; text: string; inset: string; insetAlt: string; tone: string }
export type Step = { title: string; text: string; image: string; alt: string }
export type Plate = Photo & { caption: string; size: 'tall' | 'wide' | 'square' }
export type Faq = { q: string; a: string }
export type Caption = { label: string; lines: string[] }

export const defaultContent = {
  site: {
    name: 'Azmeedia',
    /** Short line under the wordmark */
    descriptor: 'Bridal & Groom Couture',
    tagline: 'Elegance, Tailored to You.',
    location: 'Sri Lanka',
    /** Shown above the name in the opening film and in the footer. Empty hides it. */
    greeting: 'ආයුබෝවන් · வணக்கம்',
    /** Display phone number, e.g. '+94 77 123 4567'. Empty shows a placeholder. */
    phone: '',
    /** WhatsApp number in international format */
    whatsapp: '',
    /** Full profile URL, e.g. 'https://instagram.com/yourhandle' */
    instagram: '',
    seoTitle: 'Azmeedia | Bridal & Groom Designing & Tailoring',
    seoDescription:
      'Azmeedia designs and tailors bespoke bridal and groom wear in Sri Lanka. Bridal couture, traditional bridal, wedding suits and classic tailoring. Elegance, tailored to you.',
  },

  /** Accent colours used across the site (see src/content/theme.ts). */
  theme: {
    maroon: '#7a1a2e',
    maroonDeep: '#3f0c18',
    gold: '#c5a059',
    tea: '#1d4a3a',
    blush: '#f4ddd3',
  },

  nav: {
    collections: 'Collections',
    lookbook: 'Lookbook',
    films: 'Films',
    process: 'How it works',
    reviews: 'Reviews',
    faq: 'FAQ',
    contact: 'Contact',
    book: 'Book a Consultation',
  },

  hero: {
    openingLabel: 'Bridal & groom',
    openingLines: ['Wedding clothes,', 'made to measure'],
    captions: [
      { label: 'For her', lines: ['Bridal gowns', 'and saris'] },
      { label: 'For him', lines: ['Suits cut to', 'your measurements'] },
      { label: 'The workroom', lines: ['Cut, stitched and', 'finished by hand'] },
    ] as Caption[],
    button: 'Explore the Collections',
  },

  intro: {
    bar: 'About',
    statement:
      'Azmeedia designs and tailors wedding clothes for brides and grooms in Sri Lanka. Every piece is made to order and fitted to you over several appointments.',
    heading: ['Bridal and groom', 'wear made to measure'],
    approachButton: 'Our approach',
    column1: 'Gowns, traditional bridal wear and wedding suits, designed with you and made to order.',
    column1Link: 'See the collections',
    column2:
      'Getting married together? We can plan the bride’s and groom’s outfits at the same time so they work side by side.',
    column2Link: 'Book a consultation',
    image1: { image: 'bridal-veil', alt: 'A bride lifting a sheer veil', position: '50% 40%' } as Photo,
    image2: {
      image: 'philosophy-portrait',
      alt: 'A man in a dark tailored suit with a burgundy tie, arms crossed',
      position: '50% 30%',
    } as Photo,
  },

  /** The moving ribbon of wedding ceremonies under the introduction. Empty list hides it. */
  ceremonies: {
    eyebrow: 'Dressing couples for every Sri Lankan wedding',
    items: ['Engagement', 'Wedding day', 'Going-away', 'Reception', 'Homecoming', 'Pre-shoot'],
  },

  approach: {
    bar: 'Our approach',
    rows: [
      {
        label: 'Our vision',
        text: 'A wedding outfit should feel as if it was always yours. We design every piece around the person wearing it, not around a size chart.',
        inset: 'detail-rings',
        insetAlt: 'Hands with henna and rings resting on an embroidered outfit',
        image: 'bridal-couture',
        alt: 'A bride in an ornate blue and gold outfit with jewellery',
        position: '50% 25%',
        tone: '#d6bb85',
      },
      {
        label: 'The craft',
        text: 'Fabric, lace and embroidery are chosen for each piece. Nothing is taken off a rack and altered.',
        inset: 'bridal-lace-sheer',
        insetAlt: 'Close view of floral lace on a wedding gown',
        image: 'couple-lehenga',
        alt: 'A groom in a white sherwani embracing a bride in red and cream',
        position: '50% 30%',
        tone: '#7a1a2e',
      },
      {
        label: 'The experience',
        text: 'Everything is one to one and by appointment. The bride and the groom can be planned together, so the two outfits look right side by side.',
        inset: 'craft-consultation',
        insetAlt: 'Tailored jackets displayed on mannequins in an atelier',
        image: 'bridal-redgold',
        alt: 'A bride in pink and red with gold jewellery and a veil',
        position: '50% 30%',
        tone: '#1d4a3a',
      },
    ] as ApproachRow[],
    statement: ['Wedding clothes made', 'around real couples'],
    button: 'See the collections',
    /** Photographs in the drifting strip under the statement */
    strip: [
      'bridal-veil',
      'couple-hands',
      'bridal-lace-mirror',
      'collection-wedding',
      'bridal-sheer-fabric',
      'bridal-party',
      'philosophy-portrait',
      'bridal-window',
      'couple-bouquet',
      'bridal-sari',
    ],
  },

  collections: {
    bar: 'Collections',
    heading: ['Collections for the', 'bride and the groom'],
    text: 'This is what we make. Choose bride or groom to see the pieces.',
    herTab: 'Bride',
    himTab: 'Groom',
    her: [
      {
        name: 'Bridal Couture',
        text: 'White gowns, designed with you and fitted to your measurements.',
        image: 'bridal-lace-mirror',
        alt: 'A white lace wedding gown hanging in front of a gilded mirror',
        position: '50% 40%',
        enquiry: 'Bridal wear',
      },
      {
        name: 'Traditional Bridal',
        text: 'Traditional bridal wear in colour, with embroidery and detail.',
        image: 'bridal-sari',
        alt: 'A bride in a red and gold embroidered outfit with gold jewellery',
        position: '50% 25%',
        enquiry: 'Bridal wear',
      },
      {
        name: 'The Details',
        text: 'Lace, beading and finishing chosen piece by piece.',
        image: 'bridal-lace-sheer',
        alt: 'Close view of floral lace on the shoulder of a wedding gown',
        position: '50% 40%',
        enquiry: 'Bridal wear',
      },
    ] as Collection[],
    him: [
      {
        name: 'The Wedding Suit',
        text: 'Wedding suits cut to your measurements.',
        image: 'collection-wedding',
        alt: 'A checked dinner jacket worn with a white dress shirt and black bow tie',
        position: '50% 30%',
        enquiry: 'Groom wear',
      },
      {
        name: 'Classic Tailoring',
        text: 'Everyday suits in classic cuts and cloths.',
        image: 'collection-classic',
        alt: 'A man in a blue checked three-piece suit with a white pocket square',
        position: '50% 20%',
        enquiry: 'Classic tailoring',
      },
      {
        name: 'The Signature',
        text: 'One-off pieces designed around your style.',
        image: 'collection-signature',
        alt: 'A man in a black suit and black shirt adjusting his jacket',
        position: '50% 15%',
        enquiry: 'Groom wear',
      },
    ] as Collection[],
    couples: {
      eyebrow: 'For couples',
      heading: ['Both outfits,', 'planned together'],
      text: 'We design the bride’s and groom’s outfits at the same time, so the colours, fabrics and details match.',
      button: 'Book now',
      image: 'couple-lehenga',
      alt: 'A groom in a white sherwani embracing a bride in red and cream',
    },
  },

  lookbook: {
    bar: 'Lookbook',
    heading: ['Lookbook'],
    text: 'A closer look at the styles above.',
    items: [
      { image: 'bridal-couture', caption: 'Heritage bridal', size: 'tall', alt: 'A bride in an ornate blue and gold outfit with jewellery', position: '50% 25%' },
      { image: 'couple-lehenga', caption: 'Bride & groom', size: 'tall', alt: 'A groom in a white sherwani embracing a bride in red and cream', position: '50% 30%' },
      { image: 'detail-rings', caption: 'The details', size: 'wide', alt: 'Hands with henna and rings resting on an embroidered outfit' },
      { image: 'bridal-sheer-fabric', caption: 'Soft tulle', size: 'tall', alt: 'A woman framed by soft white tulle', position: '50% 50%' },
      { image: 'collection-executive', caption: 'Modern tailoring', size: 'tall', alt: 'A man in a navy suit and open white shirt walking past a glass building', position: '50% 20%' },
      { image: 'couple-hands', caption: 'Together', size: 'wide', alt: 'A bride and groom holding hands' },
      { image: 'bridal-redgold', caption: 'Traditional bride', size: 'tall', alt: 'A bride in pink and red with gold jewellery and a veil', position: '50% 30%' },
      { image: 'philosophy-portrait', caption: 'The groom', size: 'tall', alt: 'A man in a dark tailored suit with a burgundy tie', position: '50% 30%' },
      { image: 'bridal-party', caption: 'The wedding party', size: 'square', alt: 'A bride with her bridesmaids holding bouquets in a garden', position: '50% 40%' },
    ] as Plate[],
  },

  films: {
    bar: 'Films',
    heading: ['Films'],
    text: 'The same work in motion, in short films from our studio and our weddings.',
    /** The first film is shown large. */
    items: [
      { title: 'Brand film', poster: '/video/hero-poster.jpg', src: '/video/hero.mp4' },
      { title: 'Bridal film', poster: '/images/bridal-sheer-fabric-800.webp' },
      { title: 'In the atelier', poster: '/images/bridal-window-800.webp' },
    ] as Video[],
  },

  cta: {
    eyebrow: 'Seen something you like?',
    heading: ['Yours starts with', 'a consultation'],
    button: 'Book now',
    image: 'couple-bouquet',
  },

  process: {
    bar: 'How it works',
    heading: ['From the first meeting', 'to the final fitting'],
    text: 'What happens after you book. Gown or suit, every piece goes through the same four steps.',
    steps: [
      { title: 'Consultation', text: 'We talk about the occasion, your style and what you have in mind.', image: 'craft-consultation', alt: 'Tailored jackets displayed on mannequins in an atelier' },
      { title: 'Design & Fabric', text: 'We sketch the design and choose fabrics and colours with you.', image: 'bridal-lace-hanger', alt: 'A beaded lace wedding gown on a wooden hanger' },
      { title: 'Fittings', text: 'We take your measurements and adjust the piece over several fittings.', image: 'bridal-window', alt: 'A strapless gown on a dress form beside a bright window' },
      { title: 'The Final Fit', text: 'The finished piece, ready for the day.', image: 'craft-final-fit', alt: 'A man fastening the jacket of a dark tailored suit' },
    ] as Step[],
  },

  reviews: {
    bar: 'Reviews',
    heading: ['What our clients say'],
    text: 'From brides and grooms we have dressed.',
    /** Placeholders: replace with real reviews (with the customer's permission). */
    items: [
      { kind: 'video', name: 'Client name', role: 'Bride', video: { title: 'Customer review', vertical: true } },
      { kind: 'text', quote: 'Placeholder. Add a real client review here.', name: 'Client name', role: 'Bride' },
      { kind: 'video', name: 'Client name', role: 'Groom', video: { title: 'Customer review', vertical: true } },
      { kind: 'text', quote: 'Placeholder. Add a real client review here.', name: 'Client name', role: 'Groom' },
      { kind: 'text', quote: 'Placeholder. Add a real client review here.', name: 'Client names', role: 'Bride & groom' },
    ] as Review[],
  },

  faq: {
    bar: 'Questions',
    heading: ['Questions before', 'your first visit'],
    text: 'If your question isn’t here, message us and we’ll get back to you.',
    button: 'Ask us',
    whatsappMessage: 'Hello, I have a question about bridal / groom wear.',
    items: [
      {
        q: 'When should we book our first consultation?',
        a: 'As early as you can. Bespoke bridal and groom wear is made over several fittings, so we recommend getting in touch well ahead of your wedding date. We will confirm a timeline with you at your consultation.',
      },
      {
        q: 'What happens at the consultation?',
        a: 'We talk through your vision, the occasion and your personal style, look at silhouettes and fabrics together, and take your measurements.',
      },
      {
        q: 'Do you design for both the bride and the groom?',
        a: 'Yes. We design and tailor both bridal wear and groom wear, and can plan the two together so you look right side by side.',
      },
      {
        q: 'How many fittings will I need?',
        a: 'Most pieces need a few fittings as they take shape. Once your design is agreed, we will tell you how many to plan for.',
      },
      {
        q: 'Can I bring inspiration images?',
        a: 'Please do. Photos, sketches or anything that captures what you have in mind help us understand your vision from the start.',
      },
      {
        q: 'Where are you located?',
        a: 'We are based in Sri Lanka. When you book an appointment, we will share everything you need for your visit.',
      },
    ] as Faq[],
  },

  appointment: {
    bar: 'Appointments',
    heading: ['Book an appointment'],
    text: 'Tell us what you need and roughly when. We’ll reply to confirm a time for your first consultation.',
    /** Options in "What are you looking for?" */
    enquiryTypes: ['Bridal wear', 'Groom wear', 'Bride & groom together', 'Classic tailoring', 'Not sure yet'],
    image1: { image: 'bridal-lace-sheer', alt: 'Close view of floral lace on a wedding gown' } as Photo,
    image2: { image: 'appointment', alt: 'A black tailored suit and tie displayed on a mannequin', position: '50% 30%' } as Photo,
    note: 'Submitting sends a request. Your appointment is confirmed only once we reply to you directly.',
    submit: 'Request a Consultation',
  },

  footer: {
    heading: ['Visit the', 'atelier'],
    bottomLine: 'Bridal & Groom Designing & Tailoring',
  },
}

export type SiteContent = typeof defaultContent

/** Built-in photographs in /public/images (each has a -800 and a -1600 file). */
export const libraryImages = [
  'appointment',
  'bridal-couture',
  'bridal-lace-hanger',
  'bridal-lace-mirror',
  'bridal-lace-sheer',
  'bridal-party',
  'bridal-redgold',
  'bridal-sari',
  'bridal-sheer-fabric',
  'bridal-veil',
  'bridal-window',
  'collection-classic',
  'collection-executive',
  'collection-signature',
  'collection-wedding',
  'couple-bouquet',
  'couple-hands',
  'couple-lehenga',
  'craft-consultation',
  'craft-final-fit',
  'detail-rings',
  'philosophy-portrait',
]
