import { Eye, EyeOff, Lock, User as UserIcon } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { AppLogo } from '@/components/AppLogo';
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
        <div className="relative flex min-h-screen items-center justify-center bg-background px-4 py-12 sm:px-6">
            <div className="absolute top-4 right-4 sm:top-5 sm:right-5">
                <ThemeToggle />
            </div>

            <div className="w-full max-w-sm space-y-8">
                <div className="space-y-3 text-center">
                    <AppLogo className="mx-auto size-16" />
                    <div className="space-y-1">
                        <h1 className="text-2xl font-semibold tracking-tight">
                            SIGAP
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Sistem Pengingat Agenda Pimpinan · BPS Kab.
                            Mojokerto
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
                        <Label htmlFor="username">Username</Label>
                        <div className="relative">
                            <UserIcon className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                            <Input
                                id="username"
                                type="text"
                                placeholder="Masukkan username"
                                className="pl-9"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                                autoComplete="username"
                                autoFocus
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="password">Kata Sandi</Label>
                        <div className="relative">
                            <Lock className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                            <Input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Masukkan kata sandi"
                                className="pr-10 pl-9"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                autoComplete="current-password"
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon-xs"
                                className="absolute top-1.5 right-1.5 text-muted-foreground"
                                onClick={() => setShowPassword((prev) => !prev)}
                                aria-label={
                                    showPassword
                                        ? 'Sembunyikan kata sandi'
                                        : 'Lihat kata sandi'
                                }
                            >
                                {showPassword ? (
                                    <EyeOff className="size-3.5" />
                                ) : (
                                    <Eye className="size-3.5" />
                                )}
                            </Button>
                        </div>
                    </div>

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

                    <Button
                        type="submit"
                        className="w-full"
                        size="lg"
                        disabled={loginMutation.isPending}
                    >
                        {loginMutation.isPending ? 'Memproses...' : 'Masuk'}
                    </Button>
                </form>
            </div>
        </div>
    );
}
