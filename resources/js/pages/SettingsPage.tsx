import { Check, Palette, Send } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { toast } from 'sonner';
import { StableButtonLabel } from '@/components/StableButtonLabel';
import { COLOR_THEMES, useTheme } from '@/components/ThemeProvider';
import { TimePicker } from '@/components/TimePicker';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { useAuthUser } from '@/hooks/useAuth';
import { useTestWhatsapp, useUpdateSettings } from '@/hooks/useNotifications';
import { ApiError } from '@/lib/api';

const WA_TEST_COOLDOWN_KEY = 'wa-test-cooldown-until';

function getStoredCooldownSeconds(): number {
    try {
        const raw = localStorage.getItem(WA_TEST_COOLDOWN_KEY);
        if (!raw) {
            return 0;
        }
        const until = Number(raw);
        if (!Number.isFinite(until)) {
            return 0;
        }
        return Math.max(0, Math.ceil((until - Date.now()) / 1000));
    } catch {
        return 0;
    }
}

export function SettingsPage() {
    const { data: user } = useAuthUser();
    const { colorTheme, setColorTheme } = useTheme();
    const updateMutation = useUpdateSettings();
    const testWhatsappMutation = useTestWhatsapp();

    const [name, setName] = useState('');
    const [title, setTitle] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [enabled, setEnabled] = useState(true);
    const [summaryTime, setSummaryTime] = useState('06:30');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [cooldownSeconds, setCooldownSeconds] = useState<number>(() =>
        getStoredCooldownSeconds(),
    );

    useEffect(() => {
        if (user) {
            setName(user.name);
            setTitle(user.title);
            setPhoneNumber(user.phone_number ?? '');
            setEnabled(user.whatsapp_notifications_enabled);
            setSummaryTime(user.daily_summary_time || '06:30');

            const serverCooldown = user.whatsapp_test_cooldown_seconds ?? 0;
            if (serverCooldown > 0) {
                try {
                    localStorage.setItem(
                        WA_TEST_COOLDOWN_KEY,
                        String(Date.now() + serverCooldown * 1000),
                    );
                } catch {
                    // ignore storage failures
                }
                setCooldownSeconds((prev) => Math.max(prev, serverCooldown));
            }
        }
    }, [user]);

    useEffect(() => {
        if (cooldownSeconds <= 0) {
            try {
                localStorage.removeItem(WA_TEST_COOLDOWN_KEY);
            } catch {
                // ignore storage failures
            }
            return;
        }

        const timer = window.setInterval(() => {
            setCooldownSeconds((prev) => Math.max(0, prev - 1));
        }, 1000);

        return () => window.clearInterval(timer);
    }, [cooldownSeconds > 0]);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setErrorMessage(null);

        try {
            const res = await updateMutation.mutateAsync({
                name,
                title,
                phone_number: phoneNumber.trim() || null,
                whatsapp_notifications_enabled: enabled,
                daily_summary_time: summaryTime,
            });
            toast.success(res.message);
        } catch (error) {
            if (error instanceof ApiError) {
                const firstError = error.errors
                    ? Object.values(error.errors)[0]?.[0]
                    : null;
                setErrorMessage(firstError ?? error.message);
            } else {
                setErrorMessage('Gagal menyimpan pengaturan.');
            }
        }
    };

    const handleTestWhatsapp = async () => {
        try {
            const res = await testWhatsappMutation.mutateAsync();
            const nextCooldown = res.retry_after ?? 60;
            try {
                localStorage.setItem(
                    WA_TEST_COOLDOWN_KEY,
                    String(Date.now() + nextCooldown * 1000),
                );
            } catch {
                // ignore storage failures
            }
            setCooldownSeconds(nextCooldown);
            toast.success(res.message);
        } catch (error) {
            if (error instanceof ApiError) {
                toast.error(error.message);
            } else {
                toast.error('Gagal mengirim pesan uji coba WhatsApp.');
            }
        }
    };

    return (
        <div className="max-w-2xl space-y-8">
            <div>
                <h2 className="text-xl font-semibold tracking-tight">
                    Pengaturan Profil &amp; Tampilan
                </h2>
                <p className="text-sm text-muted-foreground">
                    Atur nomor WhatsApp tujuan, jam pengingat pagi (WIB), dan
                    tema warna aplikasi.
                </p>
            </div>

            <Separator />

            <section className="space-y-4">
                <div>
                    <h3 className="text-base font-semibold">
                        Profil &amp; Jadwal Pengingat Pagi
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        Sistem hanya mengirim 1 pesan ringkasan per hari pada
                        jam yang Anda tentukan untuk menghemat kuota Fonnte.
                    </p>
                </div>

                <form
                    onSubmit={(e) => void handleSubmit(e)}
                    className="space-y-4"
                >
                    {errorMessage && (
                        <Alert variant="destructive">
                            <AlertDescription>{errorMessage}</AlertDescription>
                        </Alert>
                    )}

                    <div className="space-y-2">
                        <Label htmlFor="name">Nama Lengkap</Label>
                        <Input
                            id="name"
                            placeholder="Masukkan nama lengkap"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="title">Jabatan</Label>
                        <Input
                            id="title"
                            placeholder="Masukkan jabatan"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="phone_number">
                                Nomor WhatsApp (Fonnte)
                            </Label>
                            <Input
                                id="phone_number"
                                placeholder="08xxxxxxxxxx"
                                value={phoneNumber}
                                onChange={(e) => setPhoneNumber(e.target.value)}
                            />
                            <p className="text-xs text-muted-foreground">
                                Awali dengan 08 atau 628.
                            </p>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="daily_summary_time">
                                Jam Pengingat Pagi (WIB)
                            </Label>
                            <TimePicker
                                id="daily_summary_time"
                                value={summaryTime}
                                onChange={setSummaryTime}
                            />
                            <p className="text-xs text-muted-foreground">
                                Waktu pengiriman ringkasan agenda harian.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center justify-between rounded-lg border p-3">
                        <div className="space-y-0.5">
                            <Label htmlFor="wa-enabled">
                                Aktifkan Notifikasi WhatsApp
                            </Label>
                            <p className="text-xs text-muted-foreground">
                                Kirim pengingat pagi otomatis setiap hari jika
                                ada kegiatan.
                            </p>
                        </div>
                        <Switch
                            id="wa-enabled"
                            checked={enabled}
                            onCheckedChange={setEnabled}
                        />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                        <Button
                            type="submit"
                            className="w-full sm:w-auto"
                            disabled={updateMutation.isPending}
                        >
                            <StableButtonLabel
                                loading={updateMutation.isPending}
                                idle="Simpan Pengaturan"
                                active="Menyimpan..."
                            />
                        </Button>
                    </div>
                </form>

                <Separator className="my-6" />

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h3 className="text-sm font-medium">
                            Uji Coba Koneksi Fonnte
                        </h3>
                        <p className="text-xs text-muted-foreground">
                            Kirim pesan percobaan langsung ke nomor WhatsApp
                            yang tersimpan.
                        </p>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        className="w-full sm:w-auto"
                        onClick={() => void handleTestWhatsapp()}
                        disabled={
                            testWhatsappMutation.isPending ||
                            cooldownSeconds > 0
                        }
                    >
                        <Send className="mr-2 size-4" />
                        <StableButtonLabel
                            loading={
                                testWhatsappMutation.isPending ||
                                cooldownSeconds > 0
                            }
                            idle="Kirim Pesan Uji Coba WA"
                            active={
                                testWhatsappMutation.isPending
                                    ? 'Mengirim...'
                                    : `Tunggu ${cooldownSeconds} detik`
                            }
                        />
                    </Button>
                </div>
            </section>

            <Separator />

            <section className="space-y-4">
                <div>
                    <h3 className="flex items-center gap-2 text-base font-semibold">
                        <Palette className="size-4" />
                        <span>Tema Warna Aplikasi</span>
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        Pilih kombinasi 3 warna tema sesuai selera Anda.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5 min-[380px]:grid-cols-2 sm:grid-cols-3">
                    {COLOR_THEMES.map((item) => {
                        const isSelected = colorTheme === item.id;
                        return (
                            <Button
                                key={item.id}
                                type="button"
                                variant={isSelected ? 'secondary' : 'outline'}
                                className={`h-auto w-full flex-col items-start gap-2 rounded-lg p-3 text-left ${
                                    isSelected
                                        ? 'border-primary ring-1 ring-primary'
                                        : ''
                                }`}
                                onClick={() => setColorTheme(item.id)}
                            >
                                <div className="flex w-full items-center justify-between gap-1.5">
                                    <span className="truncate text-xs font-semibold">
                                        {item.name}
                                    </span>
                                    {isSelected && (
                                        <Check className="size-3.5 shrink-0 text-primary" />
                                    )}
                                </div>
                                <div className="flex items-center gap-1.5">
                                    {item.swatches.map((hex, index) => (
                                        <span
                                            key={`${item.id}-${index}`}
                                            className="size-3.5 rounded-full border border-border"
                                            style={{
                                                backgroundColor: hex,
                                            }}
                                        />
                                    ))}
                                </div>
                            </Button>
                        );
                    })}
                </div>
            </section>
        </div>
    );
}
