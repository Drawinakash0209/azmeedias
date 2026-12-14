import { useState } from 'react'
import type { Video } from '../content/defaults'
import { useContent } from '../content/context'
import { VideoCard } from '../components/VideoCard'
import { VideoLightbox } from '../components/VideoLightbox'
import { Reveal } from '../components/ui/Reveal'
import { SectionBar, SectionHeading } from '../components/ui/SectionHeading'

/** Marketing films: one large, the rest beside it. */
export function Films() {
  const [playing, setPlaying] = useState<Video | null>(null)
  const { films } = useContent()
  const [featured, ...rest] = films.items
  if (!featured) return null

  return (
    <section id="films" aria-labelledby="films-title" className="bg-night text-ivory">
      <SectionBar index="05" label={films.bar} />
      <div className="mx-auto max-w-[1600px] px-5 pt-20 pb-24 md:px-10 md:pt-28 md:pb-32">
        <SectionHeading id="films-title" lines={films.heading} text={films.text} dark />

        <div className="mt-14 grid gap-6 md:mt-20 md:grid-cols-12">
          <Reveal className="md:col-span-8">
            <VideoCard video={featured} onPlay={setPlaying} className="aspect-video" />
            <p className="mt-3 flex justify-between text-[0.8125rem]">
              <span>{featured.title}</span>
              <span className="text-gold tabular-nums">(01)</span>
            </p>
          </Reveal>
          <div className="grid gap-6 md:col-span-4">
            {rest.map((v, i) => (
              <Reveal key={v.title + i}>
                <VideoCard video={v} onPlay={setPlaying} className="aspect-video" />
                <p className="mt-3 flex justify-between text-[0.8125rem]">
                  <span>{v.title}</span>
                  <span className="text-gold tabular-nums">({String(i + 2).padStart(2, '0')})</span>
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
      <VideoLightbox video={playing} onClose={() => setPlaying(null)} />
    </section>
  )
}
