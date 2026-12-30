import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface StableButtonLabelProps {
    loading: boolean;
    idle: ReactNode;
    active: ReactNode;
    className?: string;
}

export function StableButtonLabel({
    loading,
    idle,
    active,
    className,
}: StableButtonLabelProps) {
    return (
        <span className={cn('inline-grid place-items-center', className)}>
            <span
                aria-hidden={loading}
                className={cn(
                    'col-start-1 row-start-1 inline-flex items-center justify-center',
                    loading && 'invisible',
                )}
            >
                {idle}
            </span>
            <span
                aria-hidden={!loading}
                className={cn(
                    'col-start-1 row-start-1 inline-flex items-center justify-center',
                    !loading && 'invisible',
                )}
            >
                {active}
            </span>
        </span>
    );
}
