import type { Review } from '../content/defaults'
import { isPlayable } from '../components/VideoLightbox'

/**
 * Reviews that are ready to show: a text review with real wording, or a video review with a video.
 * The admin's starter placeholders ("Placeholder…", or a video with no file or YouTube link) are
 * left out, so visitors never see an unfinished card.
 */
export const realReviews = (items: Review[]) =>
  items.filter((r) =>
    r.kind === 'video' ? !!r.video && isPlayable(r.video) : !!r.quote?.trim() && !/^placeholder\b/i.test(r.quote.trim()),
  )
