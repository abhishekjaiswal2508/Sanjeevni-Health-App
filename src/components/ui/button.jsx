import * as React from "react"
import { cn } from "@/lib/utils"

const Button = React.forwardRef(({ className, variant = "default", size = "default", ...props }, ref) => {
  return (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
        {
          "bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-500/30": variant === "default",
          "bg-white/10 text-white hover:bg-white/20 border border-white/20 backdrop-blur-md": variant === "glass",
          "bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-500/30": variant === "destructive",
          "border border-slate-700 bg-transparent hover:bg-slate-800 text-slate-100": variant === "outline",
          "hover:bg-slate-800 hover:text-slate-100": variant === "ghost",
        },
        {
          "h-10 px-4 py-2": size === "default",
          "h-9 rounded-md px-3": size === "sm",
          "h-11 rounded-md px-8": size === "lg",
          "h-10 w-10": size === "icon",
        },
        className
      )}
      {...props}
    />
  )
})
Button.displayName = "Button"

export { Button }
