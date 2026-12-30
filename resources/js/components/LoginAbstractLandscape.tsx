export function LoginAbstractLandscape() {
    return (
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-background"
        >
            <svg
                className="h-full w-full"
                viewBox="0 0 1440 900"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                preserveAspectRatio="xMidYMid slice"
            >
                <defs>
                    <linearGradient
                        id="sky-grad"
                        x1="720"
                        y1="0"
                        x2="720"
                        y2="900"
                        gradientUnits="userSpaceOnUse"
                    >
                        <stop
                            offset="0%"
                            stopColor="var(--background)"
                            stopOpacity="1"
                        />
                        <stop
                            offset="65%"
                            stopColor="var(--primary)"
                            stopOpacity="0.08"
                        />
                        <stop
                            offset="100%"
                            stopColor="var(--secondary)"
                            stopOpacity="0.22"
                        />
                    </linearGradient>

                    <linearGradient
                        id="sun-grad"
                        x1="1120"
                        y1="110"
                        x2="1120"
                        y2="310"
                        gradientUnits="userSpaceOnUse"
                    >
                        <stop
                            offset="0%"
                            stopColor="var(--primary)"
                            stopOpacity="0.28"
                        />
                        <stop
                            offset="100%"
                            stopColor="var(--primary)"
                            stopOpacity="0.04"
                        />
                    </linearGradient>

                    <linearGradient
                        id="mountain-far"
                        x1="720"
                        y1="430"
                        x2="720"
                        y2="900"
                        gradientUnits="userSpaceOnUse"
                    >
                        <stop
                            offset="0%"
                            stopColor="var(--primary)"
                            stopOpacity="0.14"
                        />
                        <stop
                            offset="100%"
                            stopColor="var(--primary)"
                            stopOpacity="0.03"
                        />
                    </linearGradient>

                    <linearGradient
                        id="mountain-mid"
                        x1="720"
                        y1="520"
                        x2="720"
                        y2="900"
                        gradientUnits="userSpaceOnUse"
                    >
                        <stop
                            offset="0%"
                            stopColor="var(--primary)"
                            stopOpacity="0.22"
                        />
                        <stop
                            offset="100%"
                            stopColor="var(--primary)"
                            stopOpacity="0.08"
                        />
                    </linearGradient>

                    <linearGradient
                        id="hill-near"
                        x1="720"
                        y1="620"
                        x2="720"
                        y2="900"
                        gradientUnits="userSpaceOnUse"
                    >
                        <stop
                            offset="0%"
                            stopColor="var(--primary)"
                            stopOpacity="0.30"
                        />
                        <stop
                            offset="100%"
                            stopColor="var(--primary)"
                            stopOpacity="0.16"
                        />
                    </linearGradient>
                </defs>

                {/* Base Sky */}
                <rect width="1440" height="900" fill="url(#sky-grad)" />

                {/* Abstract Geometric Shapes (Upper Canvas) */}
                <circle
                    cx="180"
                    cy="170"
                    r="110"
                    stroke="var(--primary)"
                    strokeOpacity="0.14"
                    strokeWidth="1.5"
                />
                <circle
                    cx="180"
                    cy="170"
                    r="62"
                    fill="var(--primary)"
                    fillOpacity="0.06"
                />
                <path
                    d="M60 320 A120 120 0 0 1 300 320"
                    stroke="var(--border)"
                    strokeWidth="1.5"
                    strokeDasharray="6 6"
                />

                {/* Geometric Sun / Moon + Concentric Orbits */}
                <circle
                    cx="1140"
                    cy="210"
                    r="145"
                    stroke="var(--primary)"
                    strokeOpacity="0.12"
                    strokeWidth="1.5"
                    strokeDasharray="8 8"
                />
                <circle cx="1140" cy="210" r="95" fill="url(#sun-grad)" />
                <circle
                    cx="1275"
                    cy="135"
                    r="18"
                    fill="var(--primary)"
                    fillOpacity="0.14"
                />

                {/* Abstract Floating Geometric Accents */}
                <rect
                    x="270"
                    y="92"
                    width="56"
                    height="14"
                    rx="7"
                    fill="var(--primary)"
                    fillOpacity="0.12"
                />
                <rect
                    x="306"
                    y="114"
                    width="88"
                    height="14"
                    rx="7"
                    fill="var(--muted-foreground)"
                    fillOpacity="0.10"
                />
                <rect
                    x="940"
                    y="118"
                    width="72"
                    height="12"
                    rx="6"
                    fill="var(--muted-foreground)"
                    fillOpacity="0.10"
                />
                <rect
                    x="972"
                    y="138"
                    width="44"
                    height="12"
                    rx="6"
                    fill="var(--primary)"
                    fillOpacity="0.14"
                />
                <polygon
                    points="1260,330 1280,350 1260,370 1240,350"
                    fill="var(--primary)"
                    fillOpacity="0.14"
                />
                <circle
                    cx="115"
                    cy="425"
                    r="10"
                    fill="var(--primary)"
                    fillOpacity="0.18"
                />

                {/* Abstract Stylized Clouds */}
                <g fill="var(--background)" fillOpacity="0.65">
                    <rect x="210" y="260" width="130" height="26" rx="13" />
                    <rect x="245" y="244" width="68" height="24" rx="12" />
                    <rect x="1035" y="305" width="146" height="26" rx="13" />
                    <rect x="1070" y="289" width="76" height="24" rx="12" />
                </g>

                {/* Far Geometric Mountain Silhouette */}
                <path
                    d="M0 610 L170 475 L340 570 L540 435 L735 565 L930 445 L1120 555 L1295 450 L1440 555 L1440 900 L0 900 Z"
                    fill="url(#mountain-far)"
                />

                {/* Mid Rolling Abstract Hills */}
                <path
                    d="M0 660 C220 560, 410 705, 650 615 C880 530, 1110 680, 1440 585 L1440 900 L0 900 Z"
                    fill="url(#mountain-mid)"
                />

                {/* Foreground Flowing Valley Layer */}
                <path
                    d="M0 735 C290 660, 520 795, 810 715 C1060 645, 1245 755, 1440 700 L1440 900 L0 900 Z"
                    fill="url(#hill-near)"
                />

                {/* Subtle Foreground Geometric Arch Line */}
                <path
                    d="M0 785 C340 735, 620 845, 960 770 C1180 722, 1320 785, 1440 760"
                    stroke="var(--primary)"
                    strokeOpacity="0.22"
                    strokeWidth="1.5"
                />
            </svg>

            {/* Soft Center Readability Scrim for Form Contrast */}
            <div
                className="absolute inset-0"
                style={{
                    background:
                        'radial-gradient(ellipse 480px 440px at 50% 48%, color-mix(in oklch, var(--background) 82%, transparent) 0%, color-mix(in oklch, var(--background) 42%, transparent) 55%, transparent 100%)',
                }}
            />
        </div>
    );
}
