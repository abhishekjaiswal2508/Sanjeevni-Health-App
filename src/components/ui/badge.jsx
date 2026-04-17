import * as React from "react"
import { cn } from "@/lib/utils"

function Badge({ className, variant = "default", ...props }) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        {
          "border-transparent bg-blue-600 text-white": variant === "default",
          "border-transparent bg-slate-800 text-slate-100": variant === "secondary",
          "border-transparent bg-red-500 text-white shadow-lg shadow-red-500/50": variant === "destructive",
          "text-slate-100": variant === "outline",
        },
        className
      )}
      {...props}
    />
  )
}

export { Badge }
