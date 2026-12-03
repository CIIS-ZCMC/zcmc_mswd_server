import type { PropsWithChildren } from "react"
import { Link } from "@inertiajs/react"

interface AuthSplitLayoutProps {
  title?: string
  description?: string
}

/**
 * Laravel-native split authentication layout aligned with the MSWD · UIS
 * clinical blue/navy design system (`#f4f7fc` canvas, `#0c2a5b` navy,
 * `#1f5fd6` primary blue, `#e4e9f2` borders, and white elevated cards).
 */
export default function AuthSplitLayout({
  children,
  title,
  description,
}: PropsWithChildren<AuthSplitLayoutProps>) {
  return (
    <div className="relative grid min-h-dvh flex-col items-center justify-center bg-[#f4f7fc] px-6 py-10 font-sans text-[#0c2a5b] sm:px-0 lg:max-w-none lg:grid-cols-2 lg:px-0 lg:py-0 dark:bg-background dark:text-foreground">
      {/* Left: ZCMC MSWD · UIS Brand Panel */}
      <div className="relative hidden h-full flex-col overflow-hidden bg-gradient-to-br from-[#0c2a5b] via-[#133b7c] to-[#1f5fd6] p-10 text-white lg:flex dark:border-r dark:border-border">
        <div className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-white/5 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 size-96 rounded-full bg-[#7dd3fc]/10 blur-3xl" />

        <Link
          href="/login"
          className="relative z-20 flex items-center gap-3 text-lg font-medium"
        >
          <img
            alt="ZCMC Logo"
            className="size-10 shrink-0 rounded-lg object-contain"
            src="/zcmc-logo.png"
          />
          <div className="flex flex-col">
            <span className="font-heading text-base leading-tight font-extrabold tracking-tight text-white">
              MSWD · UIS
            </span>
            <span className="text-xs font-medium text-blue-100/80">
              ZCMC Medical Social Services
            </span>
          </div>
        </Link>

        <div className="relative z-20 mt-auto">
          <div className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-sm">
            <blockquote className="space-y-2.5">
              <p className="text-base leading-relaxed font-medium text-white/95">
                &ldquo;Dedicated to compassionate medical social work, patient
                advocacy, and equitable healthcare access.&rdquo;
              </p>
              <footer className="text-xs font-medium tracking-wide text-blue-100/80">
                Patient Safety Net Portal — Zamboanga City Medical Center
              </footer>
            </blockquote>
          </div>
        </div>
      </div>

      {/* Right: Sign-In Form Panel */}
      <div className="w-full lg:p-8">
        <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[400px]">
          <Link
            href="/login"
            className="relative z-20 flex items-center justify-center gap-3 lg:hidden"
          >
            <img
              alt="ZCMC Logo"
              className="size-10 shrink-0 rounded-lg object-contain"
              src="/zcmc-logo.png"
            />
            <div className="flex flex-col">
              <span className="font-heading text-base leading-tight font-extrabold tracking-tight text-[#0c2a5b] dark:text-foreground">
                MSWD · UIS
              </span>
              <span className="text-xs font-medium text-[#5b6678] dark:text-muted-foreground">
                ZCMC Medical Social Services
              </span>
            </div>
          </Link>

          <div className="flex flex-col items-start gap-1.5 text-left sm:items-center sm:text-center">
            {title && (
              <h1 className="font-heading text-xl font-bold tracking-tight text-[#0c2a5b] dark:text-foreground">
                {title}
              </h1>
            )}
            {description && (
              <p className="text-sm text-balance text-[#5b6678] dark:text-muted-foreground">
                {description}
              </p>
            )}
          </div>

          {children}
        </div>
      </div>
    </div>
  )
}
