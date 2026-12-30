import { Eye, EyeOff, Loader2, Lock, User as UserIcon } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { AppLogo } from '@/components/AppLogo';
import { ColorThemeDropdown } from '@/components/ColorThemeDropdown';
import { LoginAbstractLandscape } from '@/components/LoginAbstractLandscape';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLogin } from '@/hooks/useAuth';
import { ApiError } from '@/lib/api';

export function LoginPage() {
    const navigate = useNavigate();
    const loginMutation = useLogin();

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [remember, setRemember] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setErrorMessage(null);

        try {
            await loginMutation.mutateAsync({ username, password, remember });
            toast.success('Selamat datang kembali.');
            void navigate('/dashboard', { replace: true });
        } catch (error) {
            if (error instanceof ApiError) {
                setErrorMessage(error.message);
            } else {
                setErrorMessage('Gagal menghubungi server. Silakan coba lagi.');
            }
        }
    };

    return (
        <div className="relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-4 py-12 sm:px-6">
            <LoginAbstractLandscape />

            {/* Theme Controls */}
            <div className="absolute top-4 right-4 z-20 flex items-center gap-1 sm:top-6 sm:right-6">
                <ColorThemeDropdown />
                <ThemeToggle />
            </div>

            <div className="relative z-10 w-full max-w-[380px] space-y-8">
                <div className="space-y-4 text-center">
                    <AppLogo className="mx-auto size-16 drop-shadow-sm" />
                    <div className="space-y-1.5">
                        <h1 className="text-2xl font-bold tracking-tight sm:text-[26px]">
                            Masuk ke SIGAP
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            BPS Kabupaten Mojokerto
                        </p>
                    </div>
                </div>

                <form
                    onSubmit={(e) => void handleSubmit(e)}
                    className="space-y-5"
                >
                    {errorMessage && (
                        <Alert variant="destructive">
                            <AlertDescription>{errorMessage}</AlertDescription>
                        </Alert>
                    )}

                    <div className="space-y-2">
                        <Label
                            htmlFor="username"
                            className="pl-1 text-sm font-medium"
                        >
                            Username
                        </Label>
                        <div className="relative">
                            <UserIcon className="pointer-events-none absolute top-1/2 left-4 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                id="username"
                                type="text"
                                placeholder="Masukkan username"
                                className="h-11 rounded-full bg-background/95 pr-4 pl-11 shadow-xs"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                                autoComplete="username"
                                autoFocus
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label
                            htmlFor="password"
                            className="pl-1 text-sm font-medium"
                        >
                            Kata Sandi
                        </Label>
                        <div className="relative">
                            <Lock className="pointer-events-none absolute top-1/2 left-4 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Masukkan kata sandi"
                                className="h-11 rounded-full bg-background/95 pr-11 pl-11 shadow-xs"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                autoComplete="current-password"
                            />
                            <div className="absolute top-1/2 right-2.5 z-10 -translate-y-1/2">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-xs"
                                    className="rounded-full text-muted-foreground transition-none hover:text-foreground active:translate-y-0!"
                                    onClick={() =>
                                        setShowPassword((prev) => !prev)
                                    }
                                    aria-label={
                                        showPassword
                                            ? 'Sembunyikan kata sandi'
                                            : 'Lihat kata sandi'
                                    }
                                >
                                    {showPassword ? (
                                        <EyeOff className="size-4" />
                                    ) : (
                                        <Eye className="size-4" />
                                    )}
                                </Button>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center justify-between px-1">
                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="remember"
                                checked={remember}
                                onCheckedChange={(checked) =>
                                    setRemember(checked === true)
                                }
                            />
                            <Label
                                htmlFor="remember"
                                className="cursor-pointer text-sm font-normal text-muted-foreground"
                            >
                                Ingat sesi saya
                            </Label>
                        </div>
                        <Link
                            to="/forgot-password"
                            className="text-sm font-medium text-primary hover:underline"
                        >
                            Lupa kata sandi?
                        </Link>
                    </div>

                    <Button
                        type="submit"
                        className="h-11 w-full rounded-full text-sm font-medium shadow-sm"
                        disabled={loginMutation.isPending}
                    >
                        {loginMutation.isPending ? (
                            <>
                                <Loader2 className="mr-2 size-4 animate-spin" />
                                Memproses...
                            </>
                        ) : (
                            'Masuk'
                        )}
                    </Button>
                </form>

                <p className="text-center text-xs text-muted-foreground/80">
                    SIGAP · Sistem Pengingat Agenda Pimpinan
                </p>
            </div>
        </div>
    );
}
