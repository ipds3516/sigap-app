import {
    createContext,
    useCallback,
    useContext,
    useLayoutEffect,
    useState,
} from 'react';
import type { ReactNode } from 'react';

export type Theme = 'light' | 'dark';
export type ColorTheme = 'cobalt' | 'sage' | 'plum' | 'espresso' | 'rose';

export interface ColorThemeOption {
    id: ColorTheme;
    name: string;
    description: string;
    swatches: [string, string, string];
}

export const COLOR_THEMES: ColorThemeOption[] = [
    {
        id: 'cobalt',
        name: 'Cobalt & Slate',
        description: 'Biru eksekutif, es biru lembut & slate sejuk',
        swatches: ['#2563EB', '#DBEAFE', '#F1F5F9'],
    },
    {
        id: 'sage',
        name: 'Sage & Forest',
        description: 'Teal zamrud tenang, mint lembut & batu hangat',
        swatches: ['#0F766E', '#CCFBF1', '#F4F5F2'],
    },
    {
        id: 'plum',
        name: 'Midnight Plum',
        description: 'Violet elegan, lavender lembut & zinc halus',
        swatches: ['#6D28D9', '#EDE9FE', '#F5F4F8'],
    },
    {
        id: 'espresso',
        name: 'Warm Espresso',
        description: 'Perunggu hangat, krem pasir & alabaster',
        swatches: ['#B45309', '#FEF3C7', '#FAF8F5'],
    },
    {
        id: 'rose',
        name: 'Rose & Charcoal',
        description: 'Mawar tegas, blush lembut & charcoal hangat',
        swatches: ['#BE123C', '#FFE4E6', '#F8F6F7'],
    },
];

interface ThemeContextValue {
    theme: Theme;
    resolvedTheme: Theme;
    setTheme: (theme: Theme) => void;
    colorTheme: ColorTheme;
    setColorTheme: (colorTheme: ColorTheme) => void;
}

const STORAGE_KEY = 'theme';
const COLOR_STORAGE_KEY = 'color-theme';

const VALID_COLOR_THEMES = new Set<ColorTheme>([
    'cobalt',
    'sage',
    'plum',
    'espresso',
    'rose',
]);

const ThemeContext = createContext<ThemeContextValue>({
    theme: 'light',
    resolvedTheme: 'light',
    setTheme: () => {},
    colorTheme: 'cobalt',
    setColorTheme: () => {},
});

function readStoredTheme(): Theme {
    if (typeof window === 'undefined') {
        return 'light';
    }

    try {
        return window.localStorage.getItem(STORAGE_KEY) === 'dark'
            ? 'dark'
            : 'light';
    } catch {
        return 'light';
    }
}

function readStoredColorTheme(): ColorTheme {
    if (typeof window === 'undefined') {
        return 'cobalt';
    }

    try {
        const stored = window.localStorage.getItem(
            COLOR_STORAGE_KEY,
        ) as ColorTheme | null;
        return stored && VALID_COLOR_THEMES.has(stored) ? stored : 'cobalt';
    } catch {
        return 'cobalt';
    }
}

function writeStorage(key: string, value: string): void {
    if (typeof window === 'undefined') {
        return;
    }

    try {
        window.localStorage.setItem(key, value);
    } catch {
        // Ignore storage write errors in restricted browsing modes.
    }
}

function withoutTransitions(callback: () => void): void {
    if (typeof document === 'undefined') {
        callback();
        return;
    }

    const style = document.createElement('style');
    style.appendChild(
        document.createTextNode(
            '*,*::before,*::after{-webkit-transition:none!important;-moz-transition:none!important;-o-transition:none!important;-ms-transition:none!important;transition:none!important}',
        ),
    );
    document.head.appendChild(style);

    callback();

    void window.getComputedStyle(document.body).opacity;

    window.setTimeout(() => {
        document.head.removeChild(style);
    }, 1);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [theme, setThemeState] = useState<Theme>(() => readStoredTheme());
    const [colorTheme, setColorThemeState] = useState<ColorTheme>(() =>
        readStoredColorTheme(),
    );

    useLayoutEffect(() => {
        document.documentElement.classList.toggle('dark', theme === 'dark');
    }, [theme]);

    useLayoutEffect(() => {
        document.documentElement.dataset.theme = colorTheme;
    }, [colorTheme]);

    const setTheme = useCallback((nextTheme: Theme) => {
        withoutTransitions(() => {
            setThemeState(nextTheme);
            writeStorage(STORAGE_KEY, nextTheme);
            document.documentElement.classList.toggle(
                'dark',
                nextTheme === 'dark',
            );
        });
    }, []);

    const setColorTheme = useCallback((nextColorTheme: ColorTheme) => {
        withoutTransitions(() => {
            setColorThemeState(nextColorTheme);
            writeStorage(COLOR_STORAGE_KEY, nextColorTheme);
            document.documentElement.dataset.theme = nextColorTheme;
        });
    }, []);

    return (
        <ThemeContext.Provider
            value={{
                theme,
                resolvedTheme: theme,
                setTheme,
                colorTheme,
                setColorTheme,
            }}
        >
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme(): ThemeContextValue {
    return useContext(ThemeContext);
}
