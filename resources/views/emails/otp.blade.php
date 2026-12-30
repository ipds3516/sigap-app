<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Kode Verifikasi OTP — SIGAP</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding: 36px 16px;">
        <tr>
            <td align="center">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 520px; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 20px rgba(15, 23, 42, 0.06);">
                    <!-- Header Banner -->
                    <tr>
                        <td style="background-color: #0f172a; border-top: 4px solid #2563eb; padding: 26px 32px;">
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                                <tr>
                                    <td>
                                        <span style="display: inline-block; font-size: 18px; font-weight: 800; letter-spacing: 0.04em; color: #ffffff;">
                                            SIGAP
                                        </span>
                                        <p style="margin: 4px 0 0; font-size: 12px; color: #94a3b8;">
                                            Sistem Pengingat Agenda Pimpinan · BPS Kab. Mojokerto
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- Body Content -->
                    <tr>
                        <td style="padding: 32px;">
                            <!-- Purpose Pill -->
                            <div style="margin: 0 0 16px;">
                                <span style="display: inline-block; padding: 5px 12px; background-color: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; border-radius: 9999px; font-size: 12px; font-weight: 600;">
                                    @if ($purpose === 'change_email')
                                        Konfirmasi Email Baru
                                    @elseif ($purpose === 'reset_password')
                                        Reset Kata Sandi
                                    @else
                                        Verifikasi Email
                                    @endif
                                </span>
                            </div>

                            <h1 style="margin: 0 0 12px; font-size: 21px; font-weight: 700; line-height: 1.3; color: #0f172a;">
                                @if ($purpose === 'change_email')
                                    Konfirmasi Perubahan Alamat Email
                                @elseif ($purpose === 'reset_password')
                                    Kode OTP Reset Kata Sandi
                                @else
                                    Verifikasi Alamat Email Anda
                                @endif
                            </h1>

                            <p style="margin: 0 0 24px; font-size: 14px; line-height: 1.65; color: #475569;">
                                Halo <strong style="color: #0f172a;">{{ $recipientName }}</strong>, masukkan kode verifikasi 6 digit di bawah ini untuk
                                @if ($purpose === 'change_email')
                                    mengonfirmasi perubahan alamat email pada akun SIGAP Anda:
                                @elseif ($purpose === 'reset_password')
                                    mengatur ulang kata sandi akun SIGAP Anda:
                                @else
                                    menyelesaikan verifikasi alamat email akun SIGAP Anda:
                                @endif
                            </p>

                            <!-- OTP Box -->
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin: 0 0 24px;">
                                <tr>
                                    <td align="center" style="background-color: #f8fafc; border: 1px solid #cbd5e1; border-radius: 12px; padding: 24px 16px;">
                                        <p style="margin: 0 0 8px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.1em; color: #64748b;">
                                            Kode Verifikasi OTP
                                        </p>
                                        <div style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 34px; font-weight: 800; letter-spacing: 10px; color: #0f172a; padding-left: 10px;">
                                            {{ $code }}
                                        </div>
                                        <p style="margin: 10px 0 0; font-size: 12px; color: #64748b;">
                                            Berlaku selama <strong style="color: #0f172a;">{{ $expiresInMinutes }} menit</strong>
                                        </p>
                                    </td>
                                </tr>
                            </table>

                            <!-- Security Callout -->
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin: 0 0 20px;">
                                <tr>
                                    <td style="background-color: #fffbeb; border-left: 3px solid #f59e0b; border-radius: 0 8px 8px 0; padding: 12px 14px;">
                                        <p style="margin: 0; font-size: 12px; line-height: 1.55; color: #78350f;">
                                            <strong>Keamanan Akun:</strong> Jangan pernah membagikan kode OTP ini kepada siapa pun. Tim SIGAP tidak pernah meminta kode verifikasi Anda.
                                        </p>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin: 0; font-size: 12px; line-height: 1.55; color: #94a3b8;">
                                Jika Anda tidak merasa melakukan permintaan ini, Anda dapat mengabaikan email ini dengan aman.
                            </p>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 18px 32px; text-align: center;">
                            <p style="margin: 0; font-size: 11px; line-height: 1.5; color: #64748b;">
                                Email ini dikirim otomatis oleh <strong>SIGAP</strong> · BPS Kabupaten Mojokerto
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
