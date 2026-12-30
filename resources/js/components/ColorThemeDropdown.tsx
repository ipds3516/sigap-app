import { Check, Palette } from 'lucide-react';
import { toast } from 'sonner';
import { COLOR_THEMES, useTheme } from '@/components/ThemeProvider';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function ColorThemeDropdown() {
    const { colorTheme, setColorTheme } = useTheme();

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Pilih tema warna"
                    title="Tema Warna"
                >
                    <Palette className="size-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel>Tema Warna</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {COLOR_THEMES.map((item) => {
                    const isSelected = colorTheme === item.id;
                    return (
                        <DropdownMenuItem
                            key={item.id}
                            onClick={() => {
                                setColorTheme(item.id);
                                toast.success(
                                    `Tema "${item.name}" diterapkan.`,
                                );
                            }}
                            className="flex cursor-pointer items-center justify-between gap-2"
                        >
                            <div className="flex items-center gap-2">
                                <span className="flex items-center gap-1">
                                    {item.swatches.map((hex, index) => (
                                        <span
                                            key={`${item.id}-${index}`}
                                            className="size-3 rounded-full border border-border"
                                            style={{ backgroundColor: hex }}
                                        />
                                    ))}
                                </span>
                                <span className="text-xs font-medium">
                                    {item.name}
                                </span>
                            </div>
                            {isSelected && <Check className="size-3.5" />}
                        </DropdownMenuItem>
                    );
                })}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
