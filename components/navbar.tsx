"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ModeToggle } from "@/components/mode-toggle"
import { Brain, Upload, FileText, Briefcase } from "lucide-react"
import Image from "next/image"
import { cn } from "@/lib/utils"
import { ProfileAvatar } from "@/components/profile-avatar"

const navigation = [
  { name: "Home", href: "/", icon: Brain },
  { name: "Upload", href: "/upload", icon: Upload },
  { name: "Report", href: "/report", icon: FileText },
  { name: "Jobs", href: "/jobs", icon: Briefcase },
]

export function Navbar() {
  const pathname = usePathname()

  return (
    <nav className="sticky top-0 z-50 border-b border-border/40 bg-background/95 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-6">
        <div className="flex h-20 items-center justify-between">
          <div className="flex items-center space-x-12">
            <Link href="/" className="flex items-center space-x-3 group">
              <div className="relative">
                <Image
                  src="/logo.png"
                  alt="Logo"
                  width={56}
                  height={56}
                  className="transition-transform group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <span className="font-bold text-2xl bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                Resume AI
              </span>
            </Link>

            <div className="hidden md:flex items-center space-x-8">
              {navigation.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                      "flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:bg-accent/50",
                      isActive ? "text-primary bg-primary/10 shadow-sm" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Icon className={cn("h-4 w-4", isActive && "text-primary")} />
                    <span>{item.name}</span>
                  </Link>
                )
              })}
            </div>
          </div>

          <div className="flex items-center space-x-6">
            <div className="hidden sm:block h-6 w-px bg-border" />
            <ModeToggle />
            <ProfileAvatar />
          </div>
        </div>
      </div>
    </nav>
  )
}
