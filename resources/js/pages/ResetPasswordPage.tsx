import { ArrowLeft, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { AppLogo } from '@/components/AppLogo';
import { ColorThemeDropdown } from '@/components/ColorThemeDropdown';
import { LoginAbstractLandscape } from '@/components/LoginAbstractLandscape';
import { StableButtonLabel } from '@/components/StableButtonLabel';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useResetPassword } from '@/hooks/useAuth';
import { ApiError } from '@/lib/api';

export function ResetPasswordPage() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const resetMutation = useResetPassword();

    const token = searchParams.get('token') ?? '';
    const email = searchParams.get('email') ?? '';
    const hasValidParams = token.trim().length > 0 && email.trim().length > 0;

    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const handleResetPassword = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setErrorMessage(null);

        try {
            const res = await resetMutation.mutateAsync({
                email,
                token,
                password,
                password_confirmation: passwordConfirmation,
            });
            toast.success(res.message);
            void navigate('/login', { replace: true });
        } catch (error) {
            if (error instanceof ApiError) {
                const firstError = error.errors
                    ? Object.values(error.errors)[0]?.[0]
                    : null;
                setErrorMessage(firstError ?? error.message);
            } else {
                setErrorMessage('Gagal mengatur ulang kata sandi.');
            }
        }
    };

    return (
        <div className="relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-4 py-12 sm:px-6">
            <LoginAbstractLandscape />

            <div className="absolute top-4 right-4 z-20 flex items-center gap-1 sm:top-6 sm:right-6">
                <ColorThemeDropdown />
                <ThemeToggle />
            </div>

            <div className="relative z-10 w-full max-w-[400px] space-y-7">
                <div className="space-y-4 text-center">
                    <AppLogo className="mx-auto size-16 drop-shadow-sm" />
                    <div className="space-y-1.5">
                        <h1 className="text-2xl font-bold tracking-tight sm:text-[26px]">
                            Atur Ulang Kata Sandi
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Buat kata sandi baru untuk akun Anda.
                        </p>
                    </div>
                </div>

                {!hasValidParams ? (
                    <div className="space-y-4">
                        <Alert variant="destructive">
                            <AlertDescription>
                                Tautan reset kata sandi tidak valid atau tidak
                                lengkap. Silakan minta tautan reset baru.
                            </AlertDescription>
                        </Alert>
                        <Button
                            asChild
                            className="h-11 w-full rounded-full text-sm font-medium shadow-sm"
                        >
                            <Link to="/forgot-password">
                                Minta Link Reset Baru
                            </Link>
                        </Button>
                    </div>
                ) : (
                    <>
                        {errorMessage && (
                            <Alert variant="destructive">
                                <AlertDescription>
                                    {errorMessage}
                                </AlertDescription>
                            </Alert>
                        )}

                        <form
                            onSubmit={(e) => void handleResetPassword(e)}
                            className="space-y-4"
                        >
                            <div className="space-y-2">
                                <Label
                                    htmlFor="reset_email"
                                    className="pl-1 text-sm font-medium"
                                >
                                    Alamat Email
                                </Label>
                                <div className="relative">
                                    <Mail className="pointer-events-none absolute top-1/2 left-4 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
                                    <Input
                                        id="reset_email"
                                        type="email"
                                        value={email}
                                        readOnly
                                        className="h-11 rounded-full bg-muted/60 pr-4 pl-11 text-muted-foreground shadow-xs"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label
                                    htmlFor="reset_password"
                                    className="pl-1 text-sm font-medium"
                                >
                                    Kata Sandi Baru
                                </Label>
                                <div className="relative">
                                    <Lock className="pointer-events-none absolute top-1/2 left-4 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
                                    <Input
                                        id="reset_password"
                                        type={
                                            showPassword ? 'text' : 'password'
                                        }
                                        placeholder="Minimal 8 karakter (huruf & angka)"
                                        className="h-11 rounded-full bg-background/95 pr-11 pl-11 shadow-xs"
                                        value={password}
                                        onChange={(e) =>
                                            setPassword(e.target.value)
                                        }
                                        required
                                        autoComplete="new-password"
                                        autoFocus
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

                            <div className="space-y-2">
                                <Label
                                    htmlFor="reset_password_confirmation"
                                    className="pl-1 text-sm font-medium"
                                >
                                    Konfirmasi Kata Sandi Baru
                                </Label>
                                <div className="relative">
                                    <Lock className="pointer-events-none absolute top-1/2 left-4 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
                                    <Input
                                        id="reset_password_confirmation"
                                        type={
                                            showPassword ? 'text' : 'password'
                                        }
                                        placeholder="Ulangi kata sandi baru"
                                        className="h-11 rounded-full bg-background/95 pr-4 pl-11 shadow-xs"
                                        value={passwordConfirmation}
                                        onChange={(e) =>
                                            setPasswordConfirmation(
                                                e.target.value,
                                            )
                                        }
                                        required
                                        autoComplete="new-password"
                                    />
                                </div>
                            </div>

                            <Button
                                type="submit"
                                className="h-11 w-full rounded-full text-sm font-medium shadow-sm"
                                disabled={resetMutation.isPending}
                            >
                                <StableButtonLabel
                                    loading={resetMutation.isPending}
                                    idle="Simpan Kata Sandi"
                                    active={
                                        <span className="inline-flex items-center">
                                            <Loader2 className="mr-2 size-4 animate-spin" />
                                            Menyimpan...
                                        </span>
                                    }
                                />
                            </Button>
                        </form>
                    </>
                )}

                <div className="text-center">
                    <Link
                        to="/login"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="size-3.5" />
                        Kembali ke halaman masuk
                    </Link>
                </div>
            </div>
        </div>
    );
}
