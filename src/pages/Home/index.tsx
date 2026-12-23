import { features } from '@/config/features'
import { useHashScroll } from '@/hooks/useHashScroll'
import { Story } from '@/sections/about/Story'
import { Craving } from '@/sections/categories/Craving'
import { Collection } from '@/sections/collection/Collection'
import { CafeExperience } from '@/sections/experience/CafeExperience'
import { GiftTeaser } from '@/sections/gifting/GiftTeaser'
import { Hero } from '@/sections/hero/Hero'
import { Visit } from '@/sections/location/Visit'
import { Love } from '@/sections/reviews/Love'
import { Feed } from '@/sections/social/Feed'
import { InsideCookie } from '@/sections/storytelling/InsideCookie'
import { Strip } from '@/sections/strip/Strip'

export default function Home() {
  useHashScroll()
  return (
    <>
      <Hero /><Strip /><Collection /><InsideCookie /><Craving /><Story />
      <CafeExperience />
      {features.enableGifting && <GiftTeaser />}
      <Love /><Feed /><Visit />
    </>
  )
}
