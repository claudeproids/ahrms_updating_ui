import { requireStaff } from '@/lib/session'
import { navFor } from '@/lib/nav'
import { initials, ROLE_LABEL } from '@/lib/format'
import { Sidebar, TopBar } from '@/components/ahrms/app-nav'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff()
  const items = navFor(staff.role)
  const me = {
    fullName: staff.fullName,
    roleLabel: ROLE_LABEL[staff.role] ?? staff.role,
    organization: staff.organizationName,
    initials: initials(staff.fullName),
  }
  return (
    <div className="flex min-h-dvh">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Sidebar items={items} me={me} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar items={items} me={me} />
        <main id="main" className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-8 md:px-8">
          {children}
        </main>
      </div>
    </div>
  )
}
