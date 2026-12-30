interface AppLogoProps {
    className?: string;
}

export function AppLogo({ className = 'size-8' }: AppLogoProps) {
    return (
        <svg
            viewBox="0 0 48 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
            aria-label="Logo SIGAP BPS Kabupaten Mojokerto"
        >
            {/* Bingkai Kalender */}
            <rect
                x="4"
                y="8"
                width="38"
                height="36"
                rx="9"
                fill="#0F172A"
                stroke="#334155"
                strokeWidth="1.5"
            />
            {/* Header Kalender */}
            <path
                d="M4 17C4 12.0294 8.02944 8 13 8H33C37.9706 8 42 12.0294 42 17V19H4V17Z"
                fill="#1E293B"
            />
            {/* Pin Kalender */}
            <rect x="14" y="4" width="4" height="8" rx="2" fill="#94A3B8" />
            <rect x="28" y="4" width="4" height="8" rx="2" fill="#94A3B8" />

            {/* 3 Batang Grafik Statistik (Identitas BPS: Biru, Hijau, Oranye) */}
            <rect x="12" y="29" width="5" height="9" rx="1.5" fill="#3B82F6" />
            <rect
                x="20.5"
                y="24"
                width="5"
                height="14"
                rx="1.5"
                fill="#22C55E"
            />
            <rect x="29" y="26" width="5" height="12" rx="1.5" fill="#F59E0B" />

            {/* Lencana Sinyal Pengingat WhatsApp */}
            <circle
                cx="39"
                cy="10"
                r="6.5"
                fill="#22C55E"
                stroke="#FFFFFF"
                strokeWidth="2"
            />
            <path
                d="M36.5 10.2L38.2 11.9L41.8 8.3"
                stroke="#FFFFFF"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}
