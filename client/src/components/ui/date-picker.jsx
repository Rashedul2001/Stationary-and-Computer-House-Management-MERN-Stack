import { useState } from 'react';
import { format } from 'date-fns';
import { bn, enUS } from 'date-fns/locale';
import { CalendarIcon, ChevronDownIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Field, FieldLabel } from '@/components/ui/field';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

function parseYMD(ymd) {
  if (!ymd || typeof ymd !== 'string') return undefined;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd.trim());
  if (!match) return undefined;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const dt = new Date(year, month, day);
  return Number.isNaN(dt.getTime()) ? undefined : dt;
}

export function DatePicker({
  value,
  onChange,
  placeholder = 'Pick a date',
  language = 'en',
  className,
  disabled,
  align = 'start',
}) {
  const [open, setOpen] = useState(false);
  const selectedDate = parseYMD(value);
  const locale = language === 'bn' ? bn : enUS;

  const handleSelect = (day) => {
    if (!day) return;
    onChange?.(format(day, 'yyyy-MM-dd'));
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          data-empty={!selectedDate}
          className={cn(
            'w-full justify-between text-left font-normal data-[empty=true]:text-muted-foreground',
            className
          )}
        >
          <span className="truncate">
            {selectedDate ? format(selectedDate, 'PPP', { locale }) : <span>{placeholder}</span>}
          </span>
          <ChevronDownIcon className="h-4 w-4 shrink-0 opacity-60" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align={align}>
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={handleSelect}
          defaultMonth={selectedDate}
          locale={locale}
        />
      </PopoverContent>
    </Popover>
  );
}

export function DatePickerWithRange({
  from,
  to,
  onChange,
  label,
  placeholder = 'Pick a date',
  language = 'en',
  className,
  id = 'date-picker-range',
}) {
  const [open, setOpen] = useState(false);
  const locale = language === 'bn' ? bn : enUS;
  const fromDate = parseYMD(from);
  const toDate = parseYMD(to);
  const selectedRange = fromDate ? { from: fromDate, to: toDate } : undefined;

  const handleSelect = (nextRange) => {
    if (!nextRange?.from) {
      onChange?.({ from: '', to: '' });
      return;
    }
    const nextFrom = format(nextRange.from, 'yyyy-MM-dd');
    const nextTo = nextRange.to ? format(nextRange.to, 'yyyy-MM-dd') : '';
    onChange?.({ from: nextFrom, to: nextTo });
  };

  return (
    <Field className={cn('w-full sm:w-72 gap-1.5', className)}>
      {label && <FieldLabel htmlFor={id} className="text-xs text-muted-foreground">{label}</FieldLabel>}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            id={id}
            data-empty={!fromDate}
            className="justify-start px-2.5 font-normal data-[empty=true]:text-muted-foreground"
          >
            <CalendarIcon className="h-4 w-4 shrink-0" />
            <span className="truncate">
              {fromDate ? (
                toDate ? (
                  <>
                    {format(fromDate, 'LLL dd, y', { locale })} -{' '}
                    {format(toDate, 'LLL dd, y', { locale })}
                  </>
                ) : (
                  format(fromDate, 'LLL dd, y', { locale })
                )
              ) : (
                <span>{placeholder}</span>
              )}
            </span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto max-w-[calc(100vw-1.5rem)] max-h-[80vh] overflow-y-auto p-0" align="start">
          <Calendar
            mode="range"
            defaultMonth={fromDate}
            selected={selectedRange}
            onSelect={handleSelect}
            numberOfMonths={2}
            locale={locale}
          />
        </PopoverContent>
      </Popover>
    </Field>
  );
}
