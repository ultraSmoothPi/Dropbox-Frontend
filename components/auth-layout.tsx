import Image from "next/image"
import Link from "next/link"
import { PackageIcon } from "lucide-react"

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-svh w-full lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <Image
          src="/monsterdealz-packages.jpg"
          alt="Packages delivered to a doorstep"
          fill
          priority
          sizes="50vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/35 to-black/10" />
        <div className="relative z-10 flex h-full flex-col justify-between p-10 text-white xl:p-14">
          <Link href="/" className="inline-flex w-fit items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-[10px] bg-primary text-primary-foreground shadow-sm">
              <PackageIcon className="size-5" />
            </span>
            <span className="text-lg font-semibold tracking-tight">Smart Dropbox</span>
          </Link>
          <div className="max-w-md space-y-3 pb-2">
            <h2 className="text-4xl leading-[1.15] font-bold tracking-tight">
              Every delivery starts here.
            </h2>
            <p className="text-base leading-relaxed text-white/80">
              Sign in and continue monitoring your smart dropbox.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col bg-background">
        <div className="flex items-center gap-2.5 p-6 lg:hidden">
          <span className="flex size-9 items-center justify-center rounded-[10px] bg-primary text-primary-foreground">
            <PackageIcon className="size-5" />
          </span>
          <span className="text-lg font-semibold tracking-tight">Smart Dropbox</span>
        </div>
        <div className="flex flex-1 items-center justify-center p-6 md:p-10">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
    </div>
  )
}
