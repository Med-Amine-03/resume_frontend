import { Loader } from "@/components/loader"

export default function SuccessLoading() {
  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-64px)]">
      <Loader message="Processing success..." />
    </div>
  )
}
