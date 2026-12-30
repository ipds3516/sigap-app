import {
    KeyRound,
    LogOut,
    Monitor,
    ShieldCheck,
    Smartphone,
} from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { toast } from 'sonner';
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
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
    useLogoutOtherSessions,
    useRevokeSession,
    useUpdatePassword,
    useUserSessions,
} from '@/hooks/useAuth';
import { ApiError } from '@/lib/api';

export function SecurityPage() {
    const updatePasswordMutation = useUpdatePassword();
    const { data: sessions, isLoading: sessionsLoading } = useUserSessions();
    const revokeSessionMutation = useRevokeSession();
    const logoutOtherMutation = useLogoutOtherSessions();

    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordError, setPasswordError] = useState<string | null>(null);

    const [logoutOthersOpen, setLogoutOthersOpen] = useState(false);
    const [logoutOthersPassword, setLogoutOthersPassword] = useState('');
    const [logoutOthersError, setLogoutOthersError] = useState<string | null>(
        null,
    );
    const [revokingSessionId, setRevokingSessionId] = useState<string | null>(
        null,
    );

    const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setPasswordError(null);

        try {
            const res = await updatePasswordMutation.mutateAsync({
                current_password: currentPassword,
                password: newPassword,
                password_confirmation: confirmPassword,
            });
            toast.success(res.message);
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (error) {
            if (error instanceof ApiError) {
                const firstError = error.errors
                    ? Object.values(error.errors)[0]?.[0]
                    : null;
                setPasswordError(firstError ?? error.message);
            } else {
                setPasswordError('Gagal memperbarui kata sandi.');
            }
        }
    };

    const handleRevokeSession = async (sessionId: string) => {
        setRevokingSessionId(sessionId);
        try {
            const res = await revokeSessionMutation.mutateAsync(sessionId);
            toast.success(res.message);
        } catch (error) {
            if (error instanceof ApiError) {
                toast.error(error.message);
            } else {
                toast.error('Gagal mengeluarkan sesi perangkat.');
            }
        } finally {
            setRevokingSessionId(null);
        }
    };

    const handleLogoutOthers = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setLogoutOthersError(null);

        try {
            const res =
                await logoutOtherMutation.mutateAsync(logoutOthersPassword);
            toast.success(res.message);
            setLogoutOthersOpen(false);
            setLogoutOthersPassword('');
        } catch (error) {
            if (error instanceof ApiError) {
                const firstError = error.errors
                    ? Object.values(error.errors)[0]?.[0]
                    : null;
                setLogoutOthersError(firstError ?? error.message);
            } else {
                setLogoutOthersError('Gagal mengeluarkan perangkat lain.');
            }
        }
    };

    return (
        <div className="max-w-2xl space-y-8">
            <div>
                <h2 className="text-xl font-semibold tracking-tight">
                    Keamanan Akun
                </h2>
                <p className="text-sm text-muted-foreground">
                    Perbarui kata sandi secara berkala dan pantau perangkat yang
                    sedang aktif masuk ke akun Anda.
                </p>
            </div>

            <Separator />

            <section className="space-y-4">
                <div>
                    <h3 className="flex items-center gap-2 text-base font-semibold">
                        <KeyRound className="size-4" />
                        <span>Ubah Kata Sandi</span>
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        Gunakan kata sandi minimal 8 karakter dengan kombinasi
                        huruf dan angka untuk menjaga keamanan akun.
                    </p>
                </div>

                <form
                    onSubmit={(e) => void handlePasswordSubmit(e)}
                    className="space-y-4"
                >
                    {passwordError && (
                        <Alert variant="destructive">
                            <AlertDescription>{passwordError}</AlertDescription>
                        </Alert>
                    )}

                    <div className="space-y-2">
                        <Label htmlFor="current_password">
                            Kata Sandi Saat Ini
                        </Label>
                        <Input
                            id="current_password"
                            type="password"
                            placeholder="Masukkan kata sandi saat ini"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            required
                            autoComplete="current-password"
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="new_password">
                                Kata Sandi Baru
                            </Label>
                            <Input
                                id="new_password"
                                type="password"
                                placeholder="Minimal 8 karakter"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                required
                                autoComplete="new-password"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="confirm_password">
                                Konfirmasi Kata Sandi Baru
                            </Label>
                            <Input
                                id="confirm_password"
                                type="password"
                                placeholder="Ulangi kata sandi baru"
                                value={confirmPassword}
                                onChange={(e) =>
                                    setConfirmPassword(e.target.value)
                                }
                                required
                                autoComplete="new-password"
                            />
                        </div>
                    </div>

                    <Button
                        type="submit"
                        className="w-full sm:w-auto"
                        disabled={updatePasswordMutation.isPending}
                    >
                        <StableButtonLabel
                            loading={updatePasswordMutation.isPending}
                            idle="Perbarui Kata Sandi"
                            active="Memperbarui..."
                        />
                    </Button>
                </form>
            </section>

            <Separator />

            <section className="space-y-4">
                <div>
                    <h3 className="flex items-center gap-2 text-base font-semibold">
                        <ShieldCheck className="size-4" />
                        <span>Sesi Aktif &amp; Perangkat</span>
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        Kelola perangkat yang saat ini sedang masuk ke akun
                        Anda.
                    </p>
                </div>

                <div className="space-y-4">
                    {sessionsLoading ? (
                        <div className="space-y-3">
                            {Array.from({ length: 2 }).map((_, idx) => (
                                <div
                                    key={`session-skeleton-${idx}`}
                                    className="flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
                                >
                                    <div className="flex items-center gap-3">
                                        <Skeleton className="size-5 shrink-0 rounded" />
                                        <div className="space-y-1.5">
                                            <div className="flex items-center gap-2">
                                                <Skeleton className="h-4 w-36" />
                                                <Skeleton className="h-5 w-24 rounded-full" />
                                            </div>
                                            <Skeleton className="h-3.5 w-48" />
                                        </div>
                                    </div>
                                    <Skeleton className="h-8 w-full sm:w-20" />
                                </div>
                            ))}
                        </div>
                    ) : !sessions || sessions.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            Tidak ada sesi aktif yang tercatat di database.
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {sessions.map((session) => (
                                <div
                                    key={session.id}
                                    className="flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
                                >
                                    <div className="flex items-center gap-3">
                                        {session.device_type === 'mobile' ? (
                                            <Smartphone className="size-5 shrink-0 text-muted-foreground" />
                                        ) : (
                                            <Monitor className="size-5 shrink-0 text-muted-foreground" />
                                        )}
                                        <div className="space-y-0.5 text-sm">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="font-medium">
                                                    {session.platform} ·{' '}
                                                    {session.browser}
                                                </span>
                                                {session.is_current_device && (
                                                    <Badge variant="default">
                                                        Perangkat Ini
                                                    </Badge>
                                                )}
                                            </div>
                                            <p className="text-xs text-muted-foreground">
                                                IP: {session.ip_address} ·
                                                Terakhir aktif:{' '}
                                                {session.last_active}
                                            </p>
                                        </div>
                                    </div>

                                    {!session.is_current_device && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            className="w-full sm:w-auto"
                                            onClick={() =>
                                                void handleRevokeSession(
                                                    session.id,
                                                )
                                            }
                                            disabled={
                                                revokingSessionId ===
                                                    session.id ||
                                                revokeSessionMutation.isPending
                                            }
                                        >
                                            <LogOut className="mr-1.5 size-3.5" />
                                            <StableButtonLabel
                                                loading={
                                                    revokingSessionId ===
                                                    session.id
                                                }
                                                idle="Keluar"
                                                active="Mengeluarkan..."
                                            />
                                        </Button>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    {sessions && sessions.some((s) => !s.is_current_device) && (
                        <div className="pt-2">
                            <Button
                                type="button"
                                variant="destructive"
                                className="w-full sm:w-auto"
                                onClick={() => {
                                    setLogoutOthersError(null);
                                    setLogoutOthersPassword('');
                                    setLogoutOthersOpen(true);
                                }}
                            >
                                <LogOut className="mr-2 size-4" />
                                Keluar dari Semua Perangkat Lain
                            </Button>
                        </div>
                    )}
                </div>
            </section>

            <Dialog open={logoutOthersOpen} onOpenChange={setLogoutOthersOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            Keluar dari Semua Perangkat Lain
                        </DialogTitle>
                        <DialogDescription>
                            Masukkan kata sandi Anda untuk mengonfirmasi keluar
                            dari seluruh sesi perangkat lain.
                        </DialogDescription>
                    </DialogHeader>
                    <form
                        onSubmit={(e) => void handleLogoutOthers(e)}
                        className="space-y-4"
                    >
                        {logoutOthersError && (
                            <Alert variant="destructive">
                                <AlertDescription>
                                    {logoutOthersError}
                                </AlertDescription>
                            </Alert>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="logout_others_password">
                                Kata Sandi
                            </Label>
                            <Input
                                id="logout_others_password"
                                type="password"
                                placeholder="Masukkan kata sandi Anda"
                                value={logoutOthersPassword}
                                onChange={(e) =>
                                    setLogoutOthersPassword(e.target.value)
                                }
                                required
                                autoFocus
                            />
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setLogoutOthersOpen(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                variant="destructive"
                                disabled={logoutOtherMutation.isPending}
                            >
                                <StableButtonLabel
                                    loading={logoutOtherMutation.isPending}
                                    idle="Keluarkan Semua"
                                    active="Memproses..."
                                />
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
