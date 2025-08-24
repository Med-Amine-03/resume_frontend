import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import type { ImprovedResumeDoc, ImprovedResumeSection } from "@/lib/api"

function SectionParagraph({ section }: { section: ImprovedResumeSection }) {
  const items: string[] = Array.isArray(section.items) ? section.items : []
  return (
    <div className="space-y-2">
      <h3 className="text-lg font-semibold">{section.title}</h3>
      {items.map((p, i) => (
        <p key={i} className="text-sm text-muted-foreground whitespace-pre-wrap break-words">
          {p}
        </p>
      ))}
    </div>
  )
}

function SectionExperience({ section }: { section: ImprovedResumeSection }) {
  const items: any[] = Array.isArray(section.items) ? section.items : []
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">{section.title}</h3>
      {items.map((exp, idx) => (
        <div key={idx} className="border rounded-lg p-3">
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
            <div className="font-semibold break-words">{exp.job_title}</div>
            <div className="text-xs text-muted-foreground break-words">{exp.date}</div>
          </div>
          <div className="text-sm text-muted-foreground break-words">{exp.company}</div>
          {Array.isArray(exp.details) && exp.details.length > 0 && (
            <ul className="list-disc list-inside text-sm mt-2 space-y-1">
              {exp.details.map((d: string, i: number) => (
                <li key={i} className="break-words">
                  {d}
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  )
}

function SectionList({ section }: { section: ImprovedResumeSection }) {
  const items: any[] = Array.isArray(section.items) ? section.items : []
  const normalized = items.map((it) => {
    if (Array.isArray(it)) {
      // Handle nested arrays like [["text"], ["text2"]]
      return it.map((subItem) => (Array.isArray(subItem) ? subItem.join(" ") : String(subItem))).join(" ")
    }
    return String(it)
  })

  return (
    <div className="space-y-2">
      <h3 className="text-lg font-semibold">{section.title}</h3>
      <ul className="list-disc list-inside text-sm space-y-1">
        {normalized.map((li, i) => (
          <li key={i} className="break-words">
            {li}
          </li>
        ))}
      </ul>
    </div>
  )
}

function SectionTwoColumnList({ section }: { section: ImprovedResumeSection }) {
  const items: any[] = Array.isArray(section.items) ? section.items : []
  return (
    <div className="space-y-2">
      <h3 className="text-lg font-semibold">{section.title}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {items.map((row, idx) => {
          const content = Array.isArray(row) ? row.join(" — ") : String(row)
          return (
            <div key={idx} className="text-sm text-muted-foreground break-words border rounded-md p-2 bg-muted/30">
              {content}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function SectionEducation({ section }: { section: ImprovedResumeSection }) {
  const items: any[] = Array.isArray(section.items) ? section.items : []
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">{section.title}</h3>
      {items.map((ed, idx) => (
        <div key={idx} className="border rounded-lg p-3">
          <div className="font-semibold break-words">{ed.name || ed.degree}</div>
          <div className="text-sm text-muted-foreground break-words">
            {[ed.institution || ed.school, ed.period || ed.year].filter(Boolean).join(" • ")}
          </div>
          {Array.isArray(ed.details) && ed.details.length > 0 && (
            <ul className="list-disc list-inside text-sm mt-2 space-y-1">
              {ed.details.map((d: string, i: number) => (
                <li key={i} className="break-words">
                  {d}
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  )
}

function SectionLanguages({ section }: { section: ImprovedResumeSection }) {
  const items: any[] = Array.isArray(section.items) ? section.items : []
  return (
    <div className="space-y-2">
      <h3 className="text-lg font-semibold">{section.title}</h3>
      <div className="flex flex-wrap gap-2">
        {items.map((it, idx) => {
          const content = Array.isArray(it) ? it.join(" — ") : String(it)
          return (
            <Badge key={idx} variant="secondary" className="text-xs">
              {content}
            </Badge>
          )
        })}
      </div>
    </div>
  )
}

const normalizeType = (t?: string) => (t || "").toLowerCase().replace(/\s+/g, "_")
const isLanguagesTitle = (title?: string) => (title || "").toLowerCase().includes("languages")

export function ImprovedResumeView({ doc }: { doc: ImprovedResumeDoc }) {
  console.log("ImprovedResumeView received doc:", doc)

  return (
    <div className="space-y-4">
      {(doc.name || doc.title || doc.contact) && (
        <Card className="border bg-muted/30">
          <CardContent className="p-4">
            <div className="space-y-1">
              {doc.name && <h2 className="text-xl font-bold break-words">{doc.name}</h2>}
              {doc.title && <p className="text-sm text-muted-foreground break-words">{doc.title}</p>}
              {doc.contact && <p className="text-xs text-muted-foreground break-words">{doc.contact}</p>}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-6">
        {doc.sections.map((section, idx) => {
          console.log(`Rendering section ${idx}:`, section)

          const t = normalizeType(section.type)
          // Special case: many backends send Languages as "two_column_list"
          if (t === "two_column_list" && isLanguagesTitle(section.title)) {
            return <SectionLanguages key={idx} section={section} />
          }
          switch (t) {
            case "paragraph":
              return <SectionParagraph key={idx} section={section} />
            case "experience":
              return <SectionExperience key={idx} section={section} />
            case "list":
              return <SectionList key={idx} section={section} />
            case "two_column_list":
              return <SectionTwoColumnList key={idx} section={section} />
            case "education":
              return <SectionEducation key={idx} section={section} />
            case "languages":
              return <SectionLanguages key={idx} section={section} />
            default:
              console.log(`Unknown section type: ${t}, falling back to list`)
              return <SectionList key={idx} section={section} />
          }
        })}
      </div>
    </div>
  )
}
