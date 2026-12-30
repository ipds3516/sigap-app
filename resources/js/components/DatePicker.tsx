import { format, isValid, parse, startOfToday } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { CalendarIcon } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';

interface DatePickerProps {
    id?: string;
    value: string | null;
    onChange: (value: string) => void;
    placeholder?: string;
    disablePast?: boolean;
}

export function DatePicker({
    id,
    value,
    onChange,
    placeholder = 'Pilih tanggal',
    disablePast = true,
}: DatePickerProps) {
    const [open, setOpen] = useState(false);

    const parsedDate =
        value && value.trim() !== ''
            ? parse(value, 'yyyy-MM-dd', new Date())
            : undefined;
    const selectedDate =
        parsedDate && isValid(parsedDate) ? parsedDate : undefined;

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    id={id}
                    type="button"
                    variant="outline"
                    className={cn(
                        'w-full justify-start text-left font-normal',
                        !selectedDate && 'text-muted-foreground',
                    )}
                >
                    <CalendarIcon className="mr-2 size-4 shrink-0" />
                    <span>
                        {selectedDate
                            ? format(selectedDate, 'dd MMMM yyyy', {
                                  locale: idLocale,
                              })
                            : placeholder}
                    </span>
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                    mode="single"
                    selected={selectedDate}
                    locale={idLocale}
                    disabled={
                        disablePast ? { before: startOfToday() } : undefined
                    }
                    onSelect={(date) => {
                        if (date) {
                            onChange(format(date, 'yyyy-MM-dd'));
                            setOpen(false);
                        }
                    }}
                    autoFocus
                />
            </PopoverContent>
        </Popover>
    );
}
