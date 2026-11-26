import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { footwearMessage, type FootwearSize } from "@/lib/footwear";
import { whatsappLink } from "@/lib/catalog";

export function FootwearSizes({ name, availableSizes, selection, onChange }: {
  name: string;
  availableSizes: FootwearSize[];
  selection: FootwearSize;
  onChange: (value: FootwearSize) => void;
}) {
  return (
    <div className="mt-8 space-y-4">
      {availableSizes.length > 0 ? (
        <fieldset>
          <legend className="mb-3 text-sm font-medium">Available sizes · supplier labels</legend>
          <div className="flex flex-wrap gap-2">
            {availableSizes.map((option) => (
              <Button key={`${option.system}-${option.size}`} variant={selection.size === option.size && selection.system === option.system ? "default" : "outline"}
                className="min-h-11 min-w-11" aria-pressed={selection.size === option.size && selection.system === option.system}
                onClick={() => onChange(option)}>{option.system} {option.size}</Button>
            ))}
          </div>
        </fieldset>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">Available sizes are not yet confirmed. Ask us about your size.</p>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="footwear-system">Sizing system</Label>
              <Select value={selection.system} onValueChange={(value) => { if (value === "EU" || value === "UK") onChange({ ...selection, system: value }); }}>
                <SelectTrigger id="footwear-system" className="min-h-11"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="EU">EU</SelectItem><SelectItem value="UK">UK</SelectItem></SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="footwear-size">Your size</Label>
              <Input id="footwear-size" type="text" inputMode="decimal" value={selection.size} className="min-h-11" onChange={(event) => onChange({ ...selection, size: event.target.value })} />
            </div>
          </div>
        </>
      )}
      <details className="border-y border-border py-3 text-sm">
        <summary className="min-h-11 cursor-pointer py-3 font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">Size & fit guide</summary>
        <div className="space-y-3 pb-3 leading-relaxed text-muted-foreground">
          <p>Our supplier labels sizes 38–46 as UK. These are the supplier’s own labels, not the standard UK size scale. Choose your supplier size below; don’t convert it directly from a standard UK or EU size.</p>
          <p>Check the size label on a comfortable pair. If unsure, measure your foot from heel to longest toe in centimetres and send the measurement on WhatsApp. Fit can vary by style.</p>
          <p>We’ll confirm your size and availability before you order.</p>
        </div>
      </details>
      <Button asChild variant="outline" className="min-h-11 w-full whitespace-normal">
        <a href={whatsappLink(footwearMessage(name, selection, true))} target="_blank" rel="noopener noreferrer">Check size availability on WhatsApp</a>
      </Button>
    </div>
  );
}