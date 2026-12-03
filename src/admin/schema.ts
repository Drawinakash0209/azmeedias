import type { SiteContent } from '../content/defaults'

/* eslint-disable @typescript-eslint/no-explicit-any */
type Obj = Record<string, any>

type Base = {
  key: string
  label: string
  help?: string
  /** Only shown when this returns true for the object being edited (e.g. a review's kind). */
  when?: (obj: Obj) => boolean
}

export type Field = Base &
  (
    | { kind: 'text'; placeholder?: string }
    | { kind: 'textarea'; rows?: number }
    /** A list of strings, one per line (headings, options) */
    | { kind: 'lines'; rows?: number }
    /** An image name or URL. `positionKey` adds a click-to-set focus point stored on the same object. */
    | { kind: 'image'; positionKey?: string }
    | { kind: 'images' }
    | { kind: 'color' }
    | { kind: 'toggle' }
    | { kind: 'select'; options: string[] | ((c: SiteContent) => string[]) }
    | { kind: 'group'; fields: Field[] }
    | { kind: 'list'; fields: Field[]; itemTitle: (item: Obj, i: number) => string; blank: () => Obj; min?: number }
  )

export type Section = { id: keyof SiteContent; title: string; description: string; fields: Field[] }

const heading = (key = 'heading', label = 'Heading'): Field => ({
  kind: 'lines',
  key,
  label,
  help: 'Each line of text here is shown on its own line.',
  rows: 2,
})
const bar = (): Field => ({ kind: 'text', key: 'bar', label: 'Section label', help: 'Shown in the dark strip at the top of the section.' })
const photo = (key: string, label: string): Field => ({
  kind: 'group',
  key,
  label,
  fields: [
    { kind: 'image', key: 'image', label: 'Image', positionKey: 'position' },
    { kind: 'text', key: 'alt', label: 'Description', help: 'Describes the photo for screen readers and search engines.' },
  ],
})

const video: Field[] = [
  { kind: 'text', key: 'title', label: 'Title' },
  {
    kind: 'text',
    key: 'youtube',
    label: 'YouTube link',
    placeholder: 'https://www.youtube.com/watch?v=…',
    help: 'Paste the link of a YouTube video or Short (it can be unlisted). Recommended for anything long.',
  },
  { kind: 'image', key: 'poster', label: 'Cover image', help: 'Optional for YouTube: its own thumbnail is used otherwise.' },
  {
    kind: 'text',
    key: 'src',
    label: 'Video file link (instead of YouTube)',
    placeholder: '/video/hero.mp4',
    help: 'Leave empty when using YouTube. With neither, the card shows “Video coming soon”.',
  },
  { kind: 'toggle', key: 'vertical', label: 'Phone-shaped (vertical) video' },
]

const enquiries = (c: SiteContent) => c.appointment.enquiryTypes

const collectionItem: Field[] = [
  { kind: 'text', key: 'name', label: 'Name' },
  { kind: 'textarea', key: 'text', label: 'Description', rows: 2 },
  { kind: 'image', key: 'image', label: 'Image', positionKey: 'position' },
  { kind: 'text', key: 'alt', label: 'Image description' },
  {
    kind: 'select',
    key: 'enquiry',
    label: 'Booking type',
    options: enquiries,
    help: 'Chosen in the appointment form when a visitor clicks this card.',
  },
]

export const sections: Section[] = [
  {
    id: 'site',
    title: 'Brand & contact',
    description: 'Business name, contact details and how the site appears in Google.',
    fields: [
      { kind: 'text', key: 'name', label: 'Business name' },
      { kind: 'text', key: 'descriptor', label: 'Short line under the name' },
      { kind: 'text', key: 'tagline', label: 'Tagline' },
      { kind: 'text', key: 'location', label: 'Location' },
      { kind: 'text', key: 'greeting', label: 'Greeting', help: 'Shown over the opening film and in the footer, e.g. ආයුබෝවන් · வணக்கம். Leave empty to hide it.' },
      { kind: 'text', key: 'phone', label: 'Phone number', placeholder: '+94 77 123 4567', help: 'Used for the Call buttons. Leave empty to show a placeholder.' },
      { kind: 'text', key: 'whatsapp', label: 'WhatsApp number', placeholder: '+94 77 123 4567', help: 'International format, including +94.' },
      { kind: 'text', key: 'instagram', label: 'Instagram profile link', placeholder: 'https://instagram.com/yourhandle' },
      { kind: 'text', key: 'seoTitle', label: 'Browser tab & Google title' },
      { kind: 'textarea', key: 'seoDescription', label: 'Google description', rows: 3 },
    ],
  },
  {
    id: 'theme',
    title: 'Colours',
    description: 'The accent colours used across the site. Click a swatch to change it, or type a #code. Use “Original wording” above to go back to the original colours.',
    fields: [
      { kind: 'color', key: 'maroon', label: 'Maroon', help: 'Section headers, buttons, numbers.' },
      { kind: 'color', key: 'maroonDeep', label: 'Deep maroon', help: 'Footer, booking banner, menu on phones.' },
      { kind: 'color', key: 'gold', label: 'Saffron gold', help: 'Highlights, the ceremonies ribbon, the opening film button.' },
      { kind: 'color', key: 'tea', label: 'Films background', help: 'Background of the Films section. Keep it dark.' },
      { kind: 'color', key: 'blush', label: 'Reviews background', help: 'Background of the Reviews section. Keep it light.' },
    ],
  },
  {
    id: 'nav',
    title: 'Menu',
    description: 'Labels of the links at the top of the page and in the footer.',
    fields: [
      { kind: 'text', key: 'collections', label: 'Collections link' },
      { kind: 'text', key: 'lookbook', label: 'Lookbook link' },
      { kind: 'text', key: 'films', label: 'Films link' },
      { kind: 'text', key: 'process', label: 'How it works link' },
      { kind: 'text', key: 'reviews', label: 'Reviews link' },
      { kind: 'text', key: 'faq', label: 'FAQ link' },
      { kind: 'text', key: 'contact', label: 'Contact link' },
      { kind: 'text', key: 'book', label: 'Booking button' },
    ],
  },
  {
    id: 'hero',
    title: 'Opening film',
    description: 'The words over the film at the top of the page. The film itself is replaced by a developer.',
    fields: [
      { kind: 'text', key: 'openingLabel', label: 'First caption label' },
      heading('openingLines', 'First caption'),
      {
        kind: 'list',
        key: 'captions',
        label: 'Captions during the film',
        help: 'Timed to the film: bride, groom, then the workroom.',
        itemTitle: (c) => c.label || 'Caption',
        blank: () => ({ label: '', lines: [''] }),
        fields: [{ kind: 'text', key: 'label', label: 'Label' }, heading('lines', 'Caption')],
      },
      { kind: 'text', key: 'button', label: 'Button' },
    ],
  },
  {
    id: 'intro',
    title: 'About',
    description: 'The statement and introduction after the film.',
    fields: [
      bar(),
      { kind: 'textarea', key: 'statement', label: 'Large statement', rows: 3 },
      heading(),
      { kind: 'text', key: 'approachButton', label: 'Round button' },
      { kind: 'textarea', key: 'column1', label: 'First column', rows: 2 },
      { kind: 'text', key: 'column1Link', label: 'First column link' },
      { kind: 'textarea', key: 'column2', label: 'Second column', rows: 2 },
      { kind: 'text', key: 'column2Link', label: 'Second column link' },
      photo('image1', 'Left photo'),
      photo('image2', 'Right photo'),
    ],
  },
  {
    id: 'ceremonies',
    title: 'Ceremonies band',
    description: 'The moving ribbon of wedding ceremonies under the introduction.',
    fields: [
      { kind: 'text', key: 'eyebrow', label: 'Line above the ribbon' },
      { kind: 'lines', key: 'items', label: 'Ceremonies', help: 'One per line. Leave empty to hide the band.', rows: 6 },
    ],
  },
  {
    id: 'approach',
    title: 'Our approach',
    description: 'Bright cards on a maroon band (vision, craft, experience), a statement and the moving strip of photos.',
    fields: [
      bar(),
      heading(),
      { kind: 'textarea', key: 'intro', label: 'Text beside the heading', rows: 2 },
      {
        kind: 'list',
        key: 'rows',
        label: 'Cards',
        itemTitle: (r) => r.label || 'Card',
        blank: () => ({ label: '', text: '', inset: 'detail-rings', insetAlt: '', image: 'bridal-couture', alt: '', position: '50% 50%' }),
        fields: [
          { kind: 'text', key: 'label', label: 'Label' },
          { kind: 'textarea', key: 'text', label: 'Text', rows: 3 },
          { kind: 'image', key: 'inset', label: 'Small photo' },
          { kind: 'text', key: 'insetAlt', label: 'Small photo description' },
          { kind: 'image', key: 'image', label: 'Large photo', positionKey: 'position' },
          { kind: 'text', key: 'alt', label: 'Large photo description' },
        ],
      },
      heading('statement', 'Statement'),
      { kind: 'text', key: 'button', label: 'Button' },
      { kind: 'images', key: 'strip', label: 'Moving strip of photos' },
    ],
  },
  {
    id: 'collections',
    title: 'Collections',
    description: 'What you make, for the bride and for the groom.',
    fields: [
      bar(),
      heading(),
      { kind: 'textarea', key: 'text', label: 'Intro text', rows: 2 },
      { kind: 'text', key: 'herTab', label: 'Bride tab' },
      { kind: 'text', key: 'himTab', label: 'Groom tab' },
      { kind: 'list', key: 'her', label: 'Bride collections', itemTitle: (c) => c.name || 'Collection', blank: () => ({ name: '', text: '', image: 'bridal-couture', alt: '', position: '50% 50%', enquiry: 'Bridal wear' }), fields: collectionItem },
      { kind: 'list', key: 'him', label: 'Groom collections', itemTitle: (c) => c.name || 'Collection', blank: () => ({ name: '', text: '', image: 'collection-classic', alt: '', position: '50% 50%', enquiry: 'Groom wear' }), fields: collectionItem },
      {
        kind: 'group',
        key: 'couples',
        label: 'For couples banner',
        fields: [
          { kind: 'text', key: 'eyebrow', label: 'Small label' },
          heading(),
          { kind: 'textarea', key: 'text', label: 'Text', rows: 2 },
          { kind: 'text', key: 'button', label: 'Button' },
          { kind: 'image', key: 'image', label: 'Photo' },
          { kind: 'text', key: 'alt', label: 'Photo description' },
        ],
      },
    ],
  },
  {
    id: 'lookbook',
    title: 'Lookbook',
    description: 'The curved strip of photographs.',
    fields: [
      bar(),
      heading(),
      { kind: 'textarea', key: 'text', label: 'Text', rows: 2, help: '“Swipe / Keep scrolling to see more.” is added after it.' },
      {
        kind: 'list',
        key: 'items',
        label: 'Photos',
        itemTitle: (p) => p.caption || 'Photo',
        blank: () => ({ image: 'bridal-couture', caption: '', size: 'tall', alt: '', position: '50% 50%' }),
        fields: [
          { kind: 'image', key: 'image', label: 'Photo', positionKey: 'position' },
          { kind: 'text', key: 'caption', label: 'Caption' },
          { kind: 'text', key: 'alt', label: 'Photo description' },
        ],
      },
    ],
  },
  {
    id: 'films',
    title: 'Films',
    description: 'Marketing films. The first one is shown large.',
    fields: [
      bar(),
      heading(),
      { kind: 'textarea', key: 'text', label: 'Text', rows: 2 },
      { kind: 'list', key: 'items', label: 'Films', min: 1, itemTitle: (v) => v.title || 'Film', blank: () => ({ title: 'New film' }), fields: video },
    ],
  },
  {
    id: 'cta',
    title: 'Booking banner',
    description: 'The full-width photo with “Book now”, after the films.',
    fields: [
      { kind: 'text', key: 'eyebrow', label: 'Small label' },
      heading(),
      { kind: 'text', key: 'button', label: 'Button' },
      { kind: 'image', key: 'image', label: 'Photo' },
    ],
  },
  {
    id: 'process',
    title: 'How it works',
    description: 'The steps from first meeting to final fitting.',
    fields: [
      bar(),
      heading(),
      { kind: 'textarea', key: 'text', label: 'Text', rows: 2 },
      {
        kind: 'list',
        key: 'steps',
        label: 'Steps',
        itemTitle: (s) => s.title || 'Step',
        blank: () => ({ title: '', text: '', image: 'craft-consultation', alt: '' }),
        fields: [
          { kind: 'text', key: 'title', label: 'Title' },
          { kind: 'textarea', key: 'text', label: 'Text', rows: 2 },
          { kind: 'image', key: 'image', label: 'Photo', positionKey: 'position' },
          { kind: 'text', key: 'alt', label: 'Photo description' },
        ],
      },
    ],
  },
  {
    id: 'clients',
    title: 'Our clients',
    description: 'Real photos of clients collecting their outfits, under the workroom sign. Only use photos the clients agreed to share. Remove every photo to hide the section.',
    fields: [
      bar(),
      heading(),
      { kind: 'textarea', key: 'text', label: 'Text', rows: 2 },
      {
        kind: 'list',
        key: 'items',
        label: 'Photos',
        itemTitle: (p) => p.caption || 'Photo',
        blank: () => ({ image: 'client-collection', caption: '', alt: '', position: '50% 40%' }),
        fields: [
          { kind: 'image', key: 'image', label: 'Photo', positionKey: 'position' },
          { kind: 'text', key: 'caption', label: 'Caption' },
          { kind: 'text', key: 'alt', label: 'Photo description' },
        ],
      },
    ],
  },
  {
    id: 'reviews',
    title: 'Reviews',
    description: 'Client reviews, as text or video. Only publish real reviews, with permission.',
    fields: [
      bar(),
      heading(),
      { kind: 'textarea', key: 'text', label: 'Text', rows: 2 },
      {
        kind: 'list',
        key: 'items',
        label: 'Reviews',
        itemTitle: (r) => `${r.name || 'Review'}${r.role ? ` · ${r.role}` : ''} (${r.kind})`,
        blank: () => ({ kind: 'text', name: '', role: 'Bride', quote: '', video: { title: 'Customer review', vertical: true } }),
        fields: [
          { kind: 'select', key: 'kind', label: 'Type', options: ['text', 'video'] },
          { kind: 'text', key: 'name', label: 'Client name' },
          { kind: 'text', key: 'role', label: 'Role', placeholder: 'Bride, Groom, Bride & groom' },
          { kind: 'textarea', key: 'quote', label: 'Review', rows: 3, when: (r) => r.kind !== 'video' },
          { kind: 'group', key: 'video', label: 'Video', fields: video, when: (r) => r.kind === 'video' },
        ],
      },
    ],
  },
  {
    id: 'faq',
    title: 'FAQ',
    description: 'Questions and answers.',
    fields: [
      bar(),
      heading(),
      { kind: 'textarea', key: 'text', label: 'Text beside the questions', rows: 2 },
      { kind: 'text', key: 'button', label: 'Round button' },
      { kind: 'textarea', key: 'whatsappMessage', label: 'WhatsApp message the button starts', rows: 2 },
      {
        kind: 'list',
        key: 'items',
        label: 'Questions',
        itemTitle: (f) => f.q || 'Question',
        blank: () => ({ q: '', a: '' }),
        fields: [
          { kind: 'text', key: 'q', label: 'Question' },
          { kind: 'textarea', key: 'a', label: 'Answer', rows: 4 },
        ],
      },
    ],
  },
  {
    id: 'appointment',
    title: 'Appointments',
    description: 'The booking form section.',
    fields: [
      bar(),
      heading(),
      { kind: 'textarea', key: 'text', label: 'Text', rows: 2 },
      { kind: 'lines', key: 'enquiryTypes', label: '“What are you looking for?” options', help: 'One option per line.', rows: 5 },
      { kind: 'textarea', key: 'note', label: 'Note beside the submit button', rows: 2 },
      { kind: 'text', key: 'submit', label: 'Submit button' },
      photo('image1', 'First photo'),
      photo('image2', 'Second photo'),
    ],
  },
  {
    id: 'footer',
    title: 'Footer',
    description: 'The bottom of the page. Contact details come from Brand & contact.',
    fields: [heading(), { kind: 'text', key: 'bottomLine', label: 'Bottom line' }],
  },
]
