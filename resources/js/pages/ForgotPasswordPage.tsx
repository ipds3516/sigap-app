import { ArrowLeft, CheckCircle2, Loader2, Mail, Send } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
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
import { useForgotPassword } from '@/hooks/useAuth';
import { useCooldown } from '@/hooks/useCooldown';
import { ApiError } from '@/lib/api';

const SENT_EMAIL_STORAGE_KEY = 'forgot-password-sent-email';

export function ForgotPasswordPage() {
    const forgotMutation = useForgotPassword();

    const [email, setEmail] = useState(
        () => sessionStorage.getItem(SENT_EMAIL_STORAGE_KEY) ?? '',
    );
    const [sentEmail, setSentEmail] = useState<string | null>(() =>
        sessionStorage.getItem(SENT_EMAIL_STORAGE_KEY),
    );
    const { seconds: cooldown, startCooldown } = useCooldown(
        'forgot-password-cooldown-until',
    );
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const handleSendLink = async (event?: FormEvent<HTMLFormElement>) => {
        event?.preventDefault();
        setErrorMessage(null);

        const targetEmail = sentEmail ?? email;

        try {
            const res = await forgotMutation.mutateAsync(targetEmail);
            startCooldown(res.retry_after ?? 60);
            sessionStorage.setItem(SENT_EMAIL_STORAGE_KEY, targetEmail);
            setSentEmail(targetEmail);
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
                setErrorMessage('Gagal mengirim link reset kata sandi.');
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
                            {sentEmail
                                ? `Tautan reset kata sandi telah dikirim ke ${sentEmail}.`
                                : 'Masukkan email terverifikasi Anda untuk menerima link reset kata sandi.'}
                        </p>
                    </div>
                </div>

                {errorMessage && (
                    <Alert variant="destructive">
                        <AlertDescription>{errorMessage}</AlertDescription>
                    </Alert>
                )}

                {sentEmail ? (
                    <div className="space-y-5">
                        <div className="flex items-start gap-3 rounded-2xl border bg-background/95 p-4 text-sm shadow-xs">
                            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                            <div className="space-y-1">
                                <p className="font-medium text-foreground">
                                    Periksa kotak masuk email Anda
                                </p>
                                <p className="text-xs leading-relaxed text-muted-foreground">
                                    Klik tombol <strong>Atur Ulang Kata Sandi</strong> di dalam email untuk membuat kata sandi baru. Link berlaku selama 60 menit.
                                </p>
                            </div>
                        </div>

                        <Button
                            type="button"
                            className="h-11 w-full rounded-full text-sm font-medium shadow-sm"
                            onClick={() => void handleSendLink()}
                            disabled={forgotMutation.isPending || cooldown > 0}
                        >
                            <StableButtonLabel
                                loading={
                                    forgotMutation.isPending || cooldown > 0
                                }
                                idle={
                                    <span className="inline-flex items-center">
                                        <Send className="mr-2 size-4" />
                                        Kirim Ulang Link
                                    </span>
                                }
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

                        <div className="text-center">
                            <button
                                type="button"
                                className="text-xs font-medium text-muted-foreground hover:text-foreground hover:underline"
                                onClick={() => {
                                    sessionStorage.removeItem(
                                        SENT_EMAIL_STORAGE_KEY,
                                    );
                                    setSentEmail(null);
                                    setErrorMessage(null);
                                }}
                            >
                                Gunakan alamat email lain
                            </button>
                        </div>
                    </div>
                ) : (
                    <form
                        onSubmit={(e) => void handleSendLink(e)}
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
                                idle="Kirim Link Reset"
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
