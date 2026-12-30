import { Mail, Send, User as UserIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { toast } from 'sonner';
import { EmailVerificationDialog } from '@/components/EmailVerificationDialog';
import { StableButtonLabel } from '@/components/StableButtonLabel';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from '@/components/ui/input-otp';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
    useAuthUser,
    useRequestEmailChangeOtp,
    useVerifyEmailChangeOtp,
} from '@/hooks/useAuth';
import { useCooldown } from '@/hooks/useCooldown';
import { useUpdateSettings } from '@/hooks/useNotifications';
import { ApiError } from '@/lib/api';

export function ProfilePage() {
    const { data: user } = useAuthUser();
    const updateMutation = useUpdateSettings();
    const requestEmailChangeMutation = useRequestEmailChangeOtp();
    const verifyEmailChangeMutation = useVerifyEmailChangeOtp();

    const [name, setName] = useState('');
    const [title, setTitle] = useState('');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const [verifyEmailOpen, setVerifyEmailOpen] = useState(false);
    const [changeEmailOpen, setChangeEmailOpen] = useState(false);
    const [newEmail, setNewEmail] = useState('');
    const [changeEmailCode, setChangeEmailCode] = useState('');
    const [changeEmailOtpSent, setChangeEmailOtpSent] = useState(false);
    const {
        seconds: changeEmailCooldown,
        startCooldown: startChangeEmailCooldown,
    } = useCooldown(
        'email-change-otp-cooldown-until',
        user?.email_change_cooldown_seconds ?? 0,
    );
    const [changeEmailError, setChangeEmailError] = useState<string | null>(
        null,
    );

    useEffect(() => {
        if (user) {
            setName(user.name);
            setTitle(user.title);
        }
    }, [user]);

    const handleProfileSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!user) {
            return;
        }
        setErrorMessage(null);

        try {
            await updateMutation.mutateAsync({
                name,
                title,
                phone_number: user.phone_number,
                whatsapp_notifications_enabled:
                    user.whatsapp_notifications_enabled,
                daily_summary_time: user.daily_summary_time || '06:30',
            });
            toast.success('Informasi profil berhasil diperbarui.');
        } catch (error) {
            if (error instanceof ApiError) {
                const firstError = error.errors
                    ? Object.values(error.errors)[0]?.[0]
                    : null;
                setErrorMessage(firstError ?? error.message);
            } else {
                setErrorMessage('Gagal memperbarui profil.');
            }
        }
    };

    const handleRequestEmailChangeOtp = async () => {
        setChangeEmailError(null);
        try {
            const res = await requestEmailChangeMutation.mutateAsync(newEmail);
            setChangeEmailOtpSent(true);
            startChangeEmailCooldown(res.retry_after ?? 60);
            toast.success(res.message);
        } catch (error) {
            if (error instanceof ApiError) {
                if (error.retryAfter && error.retryAfter > 0) {
                    startChangeEmailCooldown(error.retryAfter);
                }
                const firstError = error.errors
                    ? Object.values(error.errors)[0]?.[0]
                    : null;
                setChangeEmailError(firstError ?? error.message);
            } else {
                setChangeEmailError('Gagal mengirim kode OTP ke email baru.');
            }
        }
    };

    const handleVerifyEmailChange = async (
        event: FormEvent<HTMLFormElement>,
    ) => {
        event.preventDefault();
        setChangeEmailError(null);

        try {
            const res = await verifyEmailChangeMutation.mutateAsync({
                email: newEmail,
                code: changeEmailCode,
            });
            toast.success(res.message);
            setChangeEmailOpen(false);
            setNewEmail('');
            setChangeEmailCode('');
            setChangeEmailOtpSent(false);
        } catch (error) {
            if (error instanceof ApiError) {
                const firstError = error.errors
                    ? Object.values(error.errors)[0]?.[0]
                    : null;
                setChangeEmailError(firstError ?? error.message);
            } else {
                setChangeEmailError('Gagal memverifikasi perubahan email.');
            }
        }
    };

    return (
        <div className="max-w-2xl space-y-8">
            <div>
                <h2 className="text-xl font-semibold tracking-tight">
                    Profil Saya
                </h2>
                <p className="text-sm text-muted-foreground">
                    Kelola informasi identitas akun dan verifikasi alamat email
                    Anda.
                </p>
            </div>

            <Separator />

            <section className="space-y-4">
                <div>
                    <h3 className="flex items-center gap-2 text-base font-semibold">
                        <UserIcon className="size-4" />
                        <span>Informasi Identitas</span>
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        Nama dan jabatan akan ditampilkan pada ringkasan
                        pengingat WhatsApp dan halaman utama.
                    </p>
                </div>

                <form
                    onSubmit={(e) => void handleProfileSubmit(e)}
                    className="space-y-4"
                >
                    {errorMessage && (
                        <Alert variant="destructive">
                            <AlertDescription>{errorMessage}</AlertDescription>
                        </Alert>
                    )}

                    <div className="space-y-2">
                        <Label htmlFor="profile_username">Username</Label>
                        <Input
                            id="profile_username"
                            value={user?.username ?? ''}
                            disabled
                            className="bg-muted/50"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="profile_name">Nama Lengkap</Label>
                        <Input
                            id="profile_name"
                            placeholder="Masukkan nama lengkap"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="profile_title">Jabatan</Label>
                        <Input
                            id="profile_title"
                            placeholder="Masukkan jabatan"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />
                    </div>

                    <div className="pt-2">
                        <Button
                            type="submit"
                            className="w-full sm:w-auto"
                            disabled={updateMutation.isPending}
                        >
                            <StableButtonLabel
                                loading={updateMutation.isPending}
                                idle="Simpan Profil"
                                active="Menyimpan..."
                            />
                        </Button>
                    </div>
                </form>
            </section>

            <Separator />

            <section className="space-y-4">
                <div>
                    <h3 className="flex items-center gap-2 text-base font-semibold">
                        <Mail className="size-4" />
                        <span>Email &amp; Verifikasi</span>
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        Email terverifikasi digunakan untuk mengirim kode OTP
                        pemulihan kata sandi melalui Resend.
                    </p>
                </div>

                <div className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="truncate text-sm font-medium">
                                {user?.email ?? '-'}
                            </span>
                            <Badge
                                variant={
                                    user?.email_verified
                                        ? 'default'
                                        : 'secondary'
                                }
                            >
                                {user?.email_verified
                                    ? 'Terverifikasi'
                                    : 'Belum Terverifikasi'}
                            </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Perubahan alamat email wajib dikonfirmasi dengan
                            kode OTP 6 digit.
                        </p>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                        {!user?.email_verified && (
                            <Button
                                type="button"
                                size="sm"
                                className="w-full sm:w-auto"
                                onClick={() => setVerifyEmailOpen(true)}
                            >
                                Verifikasi Email
                            </Button>
                        )}
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="w-full sm:w-auto"
                            onClick={() => {
                                setNewEmail('');
                                setChangeEmailCode('');
                                setChangeEmailOtpSent(false);
                                setChangeEmailError(null);
                                setChangeEmailOpen(true);
                            }}
                        >
                            Ganti Email
                        </Button>
                    </div>
                </div>
            </section>

            {user && (
                <EmailVerificationDialog
                    open={verifyEmailOpen}
                    onOpenChange={setVerifyEmailOpen}
                    email={user.email}
                />
            )}

            <Dialog
                open={changeEmailOpen}
                onOpenChange={(open) => {
                    setChangeEmailOpen(open);
                    if (!open) {
                        setChangeEmailError(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Ganti Alamat Email</DialogTitle>
                        <DialogDescription>
                            Masukkan email baru lalu verifikasi dengan kode OTP
                            6 digit yang dikirim ke email tersebut.
                        </DialogDescription>
                    </DialogHeader>

                    <form
                        onSubmit={(e) => void handleVerifyEmailChange(e)}
                        className="space-y-4"
                    >
                        {changeEmailError && (
                            <Alert variant="destructive">
                                <AlertDescription>
                                    {changeEmailError}
                                </AlertDescription>
                            </Alert>
                        )}

                        <div className="space-y-2">
                            <Label htmlFor="new_email">Alamat Email Baru</Label>
                            <div className="flex flex-col gap-2 sm:flex-row">
                                <Input
                                    id="new_email"
                                    type="email"
                                    placeholder="Masukkan alamat email baru"
                                    value={newEmail}
                                    onChange={(e) =>
                                        setNewEmail(e.target.value)
                                    }
                                    required
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="w-full shrink-0 sm:w-auto"
                                    onClick={() =>
                                        void handleRequestEmailChangeOtp()
                                    }
                                    disabled={
                                        !newEmail.trim() ||
                                        requestEmailChangeMutation.isPending ||
                                        changeEmailCooldown > 0
                                    }
                                >
                                    <Send className="mr-1.5 size-3.5" />
                                    <StableButtonLabel
                                        loading={
                                            requestEmailChangeMutation.isPending ||
                                            changeEmailCooldown > 0
                                        }
                                        idle="Kirim OTP"
                                        active={
                                            requestEmailChangeMutation.isPending
                                                ? 'Mengirim...'
                                                : `Ulang (${changeEmailCooldown}d)`
                                        }
                                    />
                                </Button>
                            </div>
                        </div>

                        {changeEmailOtpSent && (
                            <div className="space-y-2">
                                <Label>Kode OTP (6 Digit)</Label>
                                <div className="flex justify-center">
                                    <InputOTP
                                        maxLength={6}
                                        value={changeEmailCode}
                                        onChange={setChangeEmailCode}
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
                        )}

                        <DialogFooter className="gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setChangeEmailOpen(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={
                                    !changeEmailOtpSent ||
                                    changeEmailCode.length !== 6 ||
                                    verifyEmailChangeMutation.isPending
                                }
                            >
                                <StableButtonLabel
                                    loading={
                                        verifyEmailChangeMutation.isPending
                                    }
                                    idle="Simpan Email Baru"
                                    active="Memverifikasi..."
                                />
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
