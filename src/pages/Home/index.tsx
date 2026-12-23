import { features } from '@/config/features'
import { useHashScroll } from '@/hooks/useHashScroll'
import { Craving } from '@/sections/categories/Craving'
import { Collection } from '@/sections/collection/Collection'
import { CafeExperience } from '@/sections/experience/CafeExperience'
import { GiftTeaser } from '@/sections/gifting/GiftTeaser'
import { Hero } from '@/sections/hero/Hero'
import { Visit } from '@/sections/location/Visit'
import { Love } from '@/sections/reviews/Love'
import { InsideCookie } from '@/sections/storytelling/InsideCookie'

export default function Home() {
  useHashScroll()
  return (
    <>
      <Hero /><Collection /><InsideCookie /><Craving />
      <CafeExperience />
      {features.enableGifting && <GiftTeaser />}
      <Love /><Visit />
    </>
  )
}
