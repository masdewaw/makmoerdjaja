import * as React from "react"
import { Input } from "./input"
import { cn, formatNumber } from "@/lib/utils"

export interface NumberInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  value?: number
  onChange?: (value: number) => void
}

const NumberInput = React.forwardRef<HTMLInputElement, NumberInputProps>(
  ({ className, value, onChange, ...props }, ref) => {
    const [displayValue, setDisplayValue] = React.useState<string>(formatNumber(value ?? ''))

    React.useEffect(() => {
      setDisplayValue(formatNumber(value ?? ''))
    }, [value])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const rawValue = e.target.value.replace(/\./g, '')
      if (rawValue === '' || /^\d+$/.test(rawValue)) {
        const numValue = rawValue === '' ? 0 : parseInt(rawValue, 10)
        setDisplayValue(formatNumber(numValue || ''))
        onChange?.(numValue)
      }
    }

    return (
      <Input
        {...props}
        ref={ref}
        value={displayValue}
        onChange={handleChange}
        className={cn(className)}
      />
    )
  }
)
NumberInput.displayName = "NumberInput"

export { NumberInput }
