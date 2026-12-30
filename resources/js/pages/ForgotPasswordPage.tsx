import {
    ArrowLeft,
    Eye,
    EyeOff,
    Loader2,
    Lock,
    Mail,
    Send,
} from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { AppLogo } from '@/components/AppLogo';
import { ColorThemeDropdown } from '@/components/ColorThemeDropdown';
import { LoginAbstractLandscape } from '@/components/LoginAbstractLandscape';
import { StableButtonLabel } from '@/components/StableButtonLabel';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from '@/components/ui/input-otp';
import { Label } from '@/components/ui/label';
import { useForgotPassword, useResetPassword } from '@/hooks/useAuth';
import { useCooldown } from '@/hooks/useCooldown';
import { ApiError } from '@/lib/api';

export function ForgotPasswordPage() {
    const navigate = useNavigate();
    const forgotMutation = useForgotPassword();
    const resetMutation = useResetPassword();

    const [step, setStep] = useState<'request' | 'reset'>('request');
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const { seconds: cooldown, startCooldown } = useCooldown(
        'forgot-password-cooldown-until',
    );
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const handleSendOtp = async (event?: FormEvent<HTMLFormElement>) => {
        event?.preventDefault();
        setErrorMessage(null);

        try {
            const res = await forgotMutation.mutateAsync(email);
            startCooldown(res.retry_after ?? 60);
            setStep('reset');
            toast.success(res.message);
        } catch (error) {
            if (error instanceof ApiError) {
                if (error.retryAfter && error.retryAfter > 0) {
                    startCooldown(error.retryAfter);
                }
                const firstError = error.errors
                    ? Object.values(error.errors)[0]?.[0]
                    : null;
                setErrorMessage(firstError ?? error.message);
            } else {
                setErrorMessage('Gagal mengirim kode OTP reset kata sandi.');
            }
        }
    };

    const handleResetPassword = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setErrorMessage(null);

        try {
            const res = await resetMutation.mutateAsync({
                email,
                code,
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
                            Lupa Kata Sandi
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            {step === 'request'
                                ? 'Masukkan email terverifikasi Anda untuk menerima kode OTP 6 digit.'
                                : `Masukkan kode OTP yang dikirim ke ${email} dan kata sandi baru Anda.`}
                        </p>
                    </div>
                </div>

                {errorMessage && (
                    <Alert variant="destructive">
                        <AlertDescription>{errorMessage}</AlertDescription>
                    </Alert>
                )}

                {step === 'request' ? (
                    <form
                        onSubmit={(e) => void handleSendOtp(e)}
                        className="space-y-5"
                    >
                        <div className="space-y-2">
                            <Label
                                htmlFor="forgot_email"
                                className="pl-1 text-sm font-medium"
                            >
                                Alamat Email Terverifikasi
                            </Label>
                            <div className="relative">
                                <Mail className="pointer-events-none absolute top-1/2 left-4 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    id="forgot_email"
                                    type="email"
                                    placeholder="Masukkan alamat email"
                                    className="h-11 rounded-full bg-background/95 pr-4 pl-11 shadow-xs"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    autoComplete="email"
                                    autoFocus
                                />
                            </div>
                        </div>

                        <Button
                            type="submit"
                            className="h-11 w-full rounded-full text-sm font-medium shadow-sm"
                            disabled={forgotMutation.isPending || cooldown > 0}
                        >
                            <StableButtonLabel
                                loading={
                                    forgotMutation.isPending || cooldown > 0
                                }
                                idle="Kirim Kode OTP"
                                active={
                                    forgotMutation.isPending ? (
                                        <span className="inline-flex items-center">
                                            <Loader2 className="mr-2 size-4 animate-spin" />
                                            Mengirim...
                                        </span>
                                    ) : (
                                        `Tunggu ${cooldown} detik`
                                    )
                                }
                            />
                        </Button>
                    </form>
                ) : (
                    <form
                        onSubmit={(e) => void handleResetPassword(e)}
                        className="space-y-4"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-background/90 px-4 py-2.5 text-xs">
                            <button
                                type="button"
                                className="text-muted-foreground hover:text-foreground hover:underline"
                                onClick={() => {
                                    setStep('request');
                                    setCode('');
                                    setErrorMessage(null);
                                }}
                            >
                                Ubah Email
                            </button>
                            <Button
                                type="button"
                                variant="ghost"
                                size="xs"
                                className="rounded-full"
                                onClick={() => void handleSendOtp()}
                                disabled={
                                    forgotMutation.isPending || cooldown > 0
                                }
                            >
                                <Send className="mr-1.5 size-3" />
                                <StableButtonLabel
                                    loading={
                                        forgotMutation.isPending || cooldown > 0
                                    }
                                    idle="Kirim Ulang OTP"
                                    active={
                                        forgotMutation.isPending
                                            ? 'Mengirim...'
                                            : `Kirim Ulang (${cooldown}d)`
                                    }
                                />
                            </Button>
                        </div>

                        <div className="space-y-2">
                            <Label className="pl-1 text-sm font-medium">
                                Kode OTP (6 Digit)
                            </Label>
                            <div className="flex justify-center">
                                <InputOTP
                                    maxLength={6}
                                    value={code}
                                    onChange={setCode}
                                >
                                    <InputOTPGroup>
                                        <InputOTPSlot index={0} />
                                        <InputOTPSlot index={1} />
                                        <InputOTPSlot index={2} />
                                        <InputOTPSlot index={3} />
                                        <InputOTPSlot index={4} />
                                        <InputOTPSlot index={5} />
                                    </InputOTPGroup>
                                </InputOTP>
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
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="Minimal 8 karakter (huruf & angka)"
                                    className="h-11 rounded-full bg-background/95 pr-11 pl-11 shadow-xs"
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    required
                                    autoComplete="new-password"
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
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="Ulangi kata sandi baru"
                                    className="h-11 rounded-full bg-background/95 pr-4 pl-11 shadow-xs"
                                    value={passwordConfirmation}
                                    onChange={(e) =>
                                        setPasswordConfirmation(e.target.value)
                                    }
                                    required
                                    autoComplete="new-password"
                                />
                            </div>
                        </div>

                        <Button
                            type="submit"
                            className="h-11 w-full rounded-full text-sm font-medium shadow-sm"
                            disabled={
                                code.length !== 6 || resetMutation.isPending
                            }
                        >
                            <StableButtonLabel
                                loading={resetMutation.isPending}
                                idle="Atur Ulang Kata Sandi"
                                active={
                                    <span className="inline-flex items-center">
                                        <Loader2 className="mr-2 size-4 animate-spin" />
                                        Menyimpan...
                                    </span>
                                }
                            />
                        </Button>
                    </form>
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
