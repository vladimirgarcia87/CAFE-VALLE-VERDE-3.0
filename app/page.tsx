import Image from 'next/image'
import { AuthGate } from '@/components/auth-gate'

export default function Page() {
  return (
    <div className="relative isolate min-h-dvh overflow-hidden">
      <Image
        src="/images/plantation-bg.png"
        alt=""
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/30 via-black/45 to-black/70" aria-hidden="true" />
      <AuthGate />
    </div>
  )
}
