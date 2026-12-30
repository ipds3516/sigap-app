import { Clock, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
const MINUTES = Array.from({ length: 12 }, (_, i) =>
    String(i * 5).padStart(2, '0'),
);

interface TimePickerProps {
    id?: string;
    value: string | null;
    onChange: (value: string) => void;
    placeholder?: string;
    clearable?: boolean;
}

export function TimePicker({
    id,
    value,
    onChange,
    placeholder = 'Pilih waktu',
    clearable = false,
}: TimePickerProps) {
    const [open, setOpen] = useState(false);

    const hasValue = Boolean(value && /^\d{2}:\d{2}$/.test(value));
    const [currentHour, currentMinute] = hasValue
        ? (value as string).split(':')
        : ['08', '00'];

    const minuteOptions = MINUTES.includes(currentMinute)
        ? MINUTES
        : [...MINUTES, currentMinute].sort();

    const handleHourChange = (hour: string) => {
        onChange(`${hour}:${currentMinute}`);
    };

    const handleMinuteChange = (minute: string) => {
        onChange(`${currentHour}:${minute}`);
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    id={id}
                    type="button"
                    variant="outline"
                    className={cn(
                        'w-full justify-start text-left font-normal',
                        !hasValue && 'text-muted-foreground',
                    )}
                >
                    <Clock className="mr-2 size-4 shrink-0" />
                    <span>{hasValue ? `${value} WIB` : placeholder}</span>
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-3" align="start">
                <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                            <span className="text-xs font-medium text-muted-foreground">
                                Jam
                            </span>
                            <Select
                                value={currentHour}
                                onValueChange={handleHourChange}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {HOURS.map((hour) => (
                                        <SelectItem key={hour} value={hour}>
                                            {hour}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1">
                            <span className="text-xs font-medium text-muted-foreground">
                                Menit
                            </span>
                            <Select
                                value={currentMinute}
                                onValueChange={handleMinuteChange}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {minuteOptions.map((minute) => (
                                        <SelectItem key={minute} value={minute}>
                                            {minute}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                        {clearable && hasValue ? (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                    onChange('');
                                    setOpen(false);
                                }}
                            >
                                <X className="mr-1 size-3.5" />
                                Kosongkan
                            </Button>
                        ) : (
                            <span />
                        )}
                        <Button
                            type="button"
                            size="sm"
                            onClick={() => {
                                if (!hasValue) {
                                    onChange(`${currentHour}:${currentMinute}`);
                                }
                                setOpen(false);
                            }}
                        >
                            Selesai
                        </Button>
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
}
