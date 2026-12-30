import { MailCheck, Send } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { toast } from 'sonner';
import { StableButtonLabel } from '@/components/StableButtonLabel';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from '@/components/ui/input-otp';
import { Label } from '@/components/ui/label';
import {
    useAuthUser,
    useSendEmailVerificationOtp,
    useVerifyEmailOtp,
} from '@/hooks/useAuth';
import { useCooldown } from '@/hooks/useCooldown';
import { ApiError } from '@/lib/api';

interface EmailVerificationDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    email: string;
}

export function EmailVerificationDialog({
    open,
    onOpenChange,
    email,
}: EmailVerificationDialogProps) {
    const { data: user } = useAuthUser();
    const sendOtpMutation = useSendEmailVerificationOtp();
    const verifyOtpMutation = useVerifyEmailOtp();

    const [code, setCode] = useState('');
    const { seconds: cooldown, startCooldown } = useCooldown(
        'email-verify-otp-cooldown-until',
        user?.email_verification_cooldown_seconds ?? 0,
    );
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        if (!open) {
            setCode('');
            setErrorMessage(null);
        }
    }, [open]);

    const handleSendOtp = async () => {
        setErrorMessage(null);
        try {
            const res = await sendOtpMutation.mutateAsync();
            startCooldown(res.retry_after ?? 60);
            toast.success(res.message);
        } catch (error) {
            if (error instanceof ApiError) {
                if (error.retryAfter && error.retryAfter > 0) {
                    startCooldown(error.retryAfter);
                }
                setErrorMessage(error.message);
            } else {
                setErrorMessage('Gagal mengirim kode OTP verifikasi.');
            }
        }
    };

    const handleVerify = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setErrorMessage(null);

        try {
            const res = await verifyOtpMutation.mutateAsync(code);
            toast.success(res.message);
            onOpenChange(false);
        } catch (error) {
            if (error instanceof ApiError) {
                const firstError = error.errors
                    ? Object.values(error.errors)[0]?.[0]
                    : null;
                setErrorMessage(firstError ?? error.message);
            } else {
                setErrorMessage('Gagal memverifikasi kode OTP.');
            }
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <MailCheck className="size-4" />
                        <span>Verifikasi Alamat Email</span>
                    </DialogTitle>
                    <DialogDescription>
                        Kirim dan masukkan kode OTP 6 digit yang dikirim ke{' '}
                        <strong>{email}</strong>.
                    </DialogDescription>
                </DialogHeader>

                <form
                    onSubmit={(e) => void handleVerify(e)}
                    className="space-y-4"
                >
                    {errorMessage && (
                        <Alert variant="destructive">
                            <AlertDescription>{errorMessage}</AlertDescription>
                        </Alert>
                    )}

                    <div className="flex items-center justify-between gap-2 rounded-lg border bg-muted/30 p-3">
                        <span className="truncate text-xs text-muted-foreground">
                            {email}
                        </span>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => void handleSendOtp()}
                            disabled={sendOtpMutation.isPending || cooldown > 0}
                        >
                            <Send className="mr-1.5 size-3.5" />
                            <StableButtonLabel
                                loading={
                                    sendOtpMutation.isPending || cooldown > 0
                                }
                                idle="Kirim Kode OTP"
                                active={
                                    sendOtpMutation.isPending
                                        ? 'Mengirim...'
                                        : `Kirim Ulang (${cooldown}d)`
                                }
                            />
                        </Button>
                    </div>

                    <div className="space-y-2">
                        <Label>Kode OTP (6 Digit)</Label>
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

                    <DialogFooter className="gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            Tutup
                        </Button>
                        <Button
                            type="submit"
                            disabled={
                                code.length !== 6 || verifyOtpMutation.isPending
                            }
                        >
                            <StableButtonLabel
                                loading={verifyOtpMutation.isPending}
                                idle="Verifikasi Email"
                                active="Memverifikasi..."
                            />
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
