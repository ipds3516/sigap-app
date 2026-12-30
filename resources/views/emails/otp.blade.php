<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Kode Verifikasi OTP — SIGAP</title>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Google+Sans+Flex:opsz,wght@6..144,400..700&display=swap">
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Google+Sans+Flex:opsz,wght@6..144,400..700&display=swap');
    </style>
</head>
<body style="margin: 0; padding: 0; background-color: #f9fafb; font-family: 'Google Sans Flex', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #111827;">
    @php
        $logoSrc = isset($message) && file_exists(public_path('images/sigap-logo.png'))
            ? $message->embed(public_path('images/sigap-logo.png'))
            : asset('images/sigap-logo.png');
    @endphp
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding: 40px 16px;">
        <tr>
            <td align="center">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 500px; background-color: #ffffff; border: 1px solid #e5e7eb; border-top: 3px solid #f97316;">
                    <!-- Header -->
                    <tr>
                        <td style="padding: 24px 32px; border-bottom: 1px solid #f3f4f6;">
                            <table role="presentation" cellspacing="0" cellpadding="0">
                                <tr>
                                    <td style="vertical-align: middle; padding-right: 10px;">
                                        <img src="{{ $logoSrc }}" alt="SIGAP" width="28" height="28" style="display: block; width: 28px; height: 28px; border: 0;">
                                    </td>
                                    <td style="vertical-align: middle;">
                                        <span style="font-size: 15px; font-weight: 600; letter-spacing: 0.01em; color: #111827;">SIGAP</span>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- Body -->
                    <tr>
                        <td style="padding: 32px;">
                            <h1 style="margin: 0 0 12px; font-size: 20px; font-weight: 600; line-height: 1.35; letter-spacing: -0.01em; color: #111827;">
                                @if ($purpose === 'change_email')
                                    Konfirmasi perubahan email
                                @else
                                    Verifikasi alamat email Anda
                                @endif
                            </h1>

                            <p style="margin: 0 0 24px; font-size: 14px; line-height: 1.65; color: #4b5563;">
                                Halo <strong style="color: #111827; font-weight: 600;">{{ $recipientName }}</strong>, gunakan kode verifikasi di bawah ini untuk
                                @if ($purpose === 'change_email')
                                    mengonfirmasi perubahan alamat email pada akun SIGAP Anda.
                                @else
                                    menyelesaikan verifikasi alamat email akun SIGAP Anda.
                                @endif
                            </p>

                            <!-- OTP Box -->
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin: 0 0 24px;">
                                <tr>
                                    <td align="center" style="background-color: #f9fafb; border: 1px solid #e5e7eb; padding: 22px 16px;">
                                        <div style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 30px; font-weight: 700; letter-spacing: 8px; color: #111827; padding-left: 8px;">
                                            {{ $code }}
                                        </div>
                                        <p style="margin: 10px 0 0; font-size: 12px; color: #6b7280;">
                                            Berlaku selama {{ $expiresInMinutes }} menit
                                        </p>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin: 0; font-size: 13px; line-height: 1.6; color: #6b7280;">
                                Jangan bagikan kode ini kepada siapa pun. Jika Anda tidak merasa melakukan permintaan ini, abaikan email ini.
                            </p>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="padding: 18px 32px; border-top: 1px solid #f3f4f6;">
                            <p style="margin: 0; font-size: 12px; color: #9ca3af;">
                                SIGAP · BPS Kabupaten Mojokerto
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
