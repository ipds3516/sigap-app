import { Loader2 } from 'lucide-react';
import { AppLogo } from '@/components/AppLogo';

export function SessionCheckLoader() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-6">
            <AppLogo className="size-11" />
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin text-primary" />
                <span>Memeriksa sesi...</span>
            </div>
        </div>
    );
}
