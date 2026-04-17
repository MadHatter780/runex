<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Kode OTP Login</title>
</head>
<body style="margin:0;padding:0;background:#f4f7fb;font-family:Arial,Helvetica,sans-serif;color:#12223d;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;background:linear-gradient(180deg,#f7f9fc 0%,#eef3f9 100%);">
        <tr>
            <td align="center" style="padding:32px 16px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;max-width:600px;">
                    <tr>
                        <td style="padding:0 0 16px 0;text-align:center;">
                            <span style="display:inline-block;font-size:12px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:#7c3aed;">
                                Runex Security Login
                            </span>
                        </td>
                    </tr>
                    <tr>
                        <td style="background:#ffffff;border:1px solid #dbe4f0;border-radius:28px;padding:0;overflow:hidden;box-shadow:0 18px 48px rgba(27,39,94,0.08);">
                            <div style="height:8px;background:linear-gradient(90deg,#1e1b7a 0%,#5b21b6 45%,#dc2626 100%);"></div>

                            <div style="padding:32px 32px 10px;text-align:center;">
                                <div style="display:inline-block;padding:14px;border-radius:22px;background:linear-gradient(135deg,#eef2ff 0%,#fff1f2 100%);border:1px solid #e7e5ff;">
                                    <svg width="64" height="64" viewBox="0 0 50.019684 50.019684" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="display:block;">
                                        <defs>
                                            <linearGradient id="runexGradientA" x1="0%" y1="0%" x2="100%" y2="100%">
                                                <stop offset="0%" stop-color="#000080"/>
                                                <stop offset="100%" stop-color="#aa0000"/>
                                            </linearGradient>
                                        </defs>
                                        <g transform="translate(-26.020632,-197.74142)">
                                            <path
                                                fill="url(#runexGradientA)"
                                                d="m 31.284395,197.74142 c -2.915601,0 -5.263761,2.3461 -5.263761,5.26169 v 39.49423 c 0,2.9156 2.34816,5.26376 5.263761,5.26376 h 39.49423 c 2.915601,0 5.261695,-2.34816 5.261695,-5.26376 v -39.49423 c 0,-2.91559 -2.346094,-5.26169 -5.261695,-5.26169 z m 8.197433,13.07207 0.0078,0.002 h 13.554728 4.396115 c 2.29793,0 4.061823,0.25623 5.300968,0.76946 1.251229,0.50099 2.229549,1.37129 2.939355,2.60552 0.721863,1.22196 1.086239,2.50689 1.086239,3.86333 0,1.45411 -0.42872,2.84225 -1.295011,4.16202 -0.854204,1.3197 -2.269026,2.24592 -4.242119,2.77141 l 3.064413,10.85153 h -5.740218 l -2.599842,-9.95701 h -4.583699 l -1.63866,9.95701 H 48.2415 v 0.008 h -7.394381 -0.01395 a 1.2562425,1.3934247 0 0 1 -1.245919,-1.39888 1.2562425,1.3934247 0 0 1 1.245919,-1.38854 h 0.0217 3.808553 v -0.008 h 1.925464 a 1.2562425,1.3934247 0 0 0 1.259871,-1.39836 1.2562425,1.3934247 0 0 0 -1.127063,-1.38079 h -8.597408 a 1.2562425,1.3934247 0 0 1 -1.245919,-1.39062 1.2562425,1.3934247 0 0 1 1.245919,-1.39681 h 0.0057 0.0078 10.613305 a 1.2562425,1.3934247 0 0 0 1.129131,-1.38286 1.2562425,1.3934247 0 0 0 -1.099675,-1.39061 h -5.23844 a 1.2562425,1.3934247 0 0 1 -1.243852,-1.39062 1.2562425,1.3934247 0 0 1 1.243852,-1.39629 h 0.0078 0.0083 4.548559 a 1.2562425,1.3934247 0 0 0 1.09399,-1.38287 1.2562425,1.3934247 0 0 0 -1.141015,-1.38079 H 42.1986 42.1929 a 1.2562425,1.3934247 0 0 1 -1.246435,-1.39836 1.2562425,1.3934247 0 0 1 1.246435,-1.38855 h 0.0057 6.77168 0.0057 1.765784 v 0.006 a 1.2562425,1.3934247 0 0 0 1.167887,-1.38854 1.2562425,1.3934247 0 0 0 -1.113627,-1.39061 h -11.306287 -0.0078 a 1.2562425,1.3934247 0 0 1 -1.246436,-1.38907 1.2562425,1.3934247 0 0 1 1.246436,-1.39836 z m 13.555245,4.38371 -1.050065,6.33863 h 3.647322 c 1.407645,0 2.440429,-0.0916 3.102136,-0.27492 0.673767,-0.19549 1.224292,-0.56206 1.645378,-1.09967 0.433145,-0.5498 0.643888,-1.22214 0.643888,-2.01642 0,-1.03864 -0.325312,-1.78825 -0.987019,-2.25257 -0.649678,-0.46445 -1.741611,-0.69505 -3.269568,-0.69505 z m -18.387508,1.24127 h 0.09198 a 1.2562425,1.3934247 0 0 1 0.0057,0 h 2.791044 a 1.2562425,1.3934247 0 0 1 1.255737,1.39475 1.2562425,1.3934247 0 0 1 -1.255737,1.39268 h -2.888712 v -0.004 a 1.2562425,1.3934247 0 0 1 -1.160136,-1.38854 1.2562425,1.3934247 0 0 1 1.160136,-1.39062 z m 3.167765,5.42964 h 1.783354 a 1.2562425,1.3934247 0 0 1 1.255737,1.39268 1.2562425,1.3934247 0 0 1 -1.255737,1.39475 H 37.81733 v -0.0119 a 1.2562425,1.3934247 0 0 1 -1.099158,-1.38286 1.2562425,1.3934247 0 0 1 1.099158,-1.38286 z m -3.923792,11.18795 h 2.888713 a 1.2562425,1.3934247 0 0 1 1.256254,1.39423 1.2562425,1.3934247 0 0 1 -1.256254,1.39268 h -2.888713 v -0.004 a 1.2562425,1.3934247 0 0 1 -1.160135,-1.39061 1.2562425,1.3934247 0 0 1 1.160135,-1.38854 z" />
                                            <path
                                                fill="#f2f2f2"
                                                d="m 39.482345,210.81246 a 1.2562425,1.3934247 0 0 0 -1.246436,1.39836 1.2562425,1.3934247 0 0 0 1.246436,1.38958 h 0.0067 11.307321 a 1.2562425,1.3934247 0 0 1 1.113627,1.38958 1.2562425,1.3934247 0 0 1 -1.169438,1.38958 v -0.007 h -1.76475 -0.0062 -6.771163 -0.0062 a 1.2562425,1.3934247 0 0 0 -1.246436,1.38958 1.2562425,1.3934247 0 0 0 1.246436,1.39785 h 0.0062 5.860624 a 1.2562425,1.3934247 0 0 1 1.141016,1.38234 1.2562425,1.3934247 0 0 1 -1.09244,1.38183 h -4.550627 -0.0067 -0.0072 a 1.2562425,1.3934247 0 0 0 -1.245919,1.39733 1.2562425,1.3934247 0 0 0 1.245919,1.3901 h 5.236889 a 1.2562425,1.3934247 0 0 1 1.099675,1.39009 1.2562425,1.3934247 0 0 1 -1.12758,1.38235 h -10.614339 -0.0067 -0.0067 a 1.2562425,1.3934247 0 0 0 -1.246436,1.39733 1.2562425,1.3934247 0 0 0 1.246436,1.38958 h 8.597408 a 1.2562425,1.3934247 0 0 1 1.12758,1.38234 1.2562425,1.3934247 0 0 1 -1.260388,1.39733 h -1.925464 v 0.008 h -3.808553 -0.0217 a 1.2562425,1.3934247 0 0 0 -1.246436,1.38958 1.2562425,1.3934247 0 0 0 1.246436,1.39733 h 0.01343 7.393864 v -0.007 h 1.490865 l 1.638143,-9.95805 h 4.585767 l 2.597774,9.95805 h 5.741252 L 61.228821,224.9873 c 1.973092,-0.52549 3.388948,-1.45274 4.243152,-2.77244 0.866291,-1.31977 1.295011,-2.70739 1.295011,-4.1615 0,-1.35644 -0.363342,-2.64189 -1.085205,-3.86385 -0.709806,-1.23423 -1.689677,-2.1035 -2.940906,-2.60449 -1.239145,-0.51323 -3.002005,-0.7705 -5.299935,-0.7705 H 53.044307 39.489579 l -0.0072,-5.1e-4 z m 13.554728,4.38474 h 3.732072 c 1.527957,0 2.61989,0.2306 3.269568,0.69505 0.661707,0.46432 0.987019,1.21393 0.987019,2.25257 0,0.79428 -0.210743,1.46662 -0.643888,2.01642 -0.421086,0.53761 -0.971611,0.90418 -1.645378,1.09967 -0.661707,0.18328 -1.694491,0.27492 -3.102136,0.27492 h -3.647322 z m -18.295008,1.24179 a 1.2562425,1.3934247 0 0 0 -0.09302,0.004 v 5.2e-4 a 1.2562425,1.3934247 0 0 0 -1.159103,1.38906 1.2562425,1.3934247 0 0 0 1.159103,1.38958 v 0.004 h 2.888712 a 1.2562425,1.3934247 0 0 0 1.256771,-1.3932 1.2562425,1.3934247 0 0 0 -1.256771,-1.39371 h -2.791044 a 1.2562425,1.3934247 0 0 0 -0.0047,0 z m 3.075265,5.42912 v 0.0103 a 1.2562425,1.3934247 0 0 0 -1.100191,1.38286 1.2562425,1.3934247 0 0 0 1.100191,1.38234 v 0.0109 h 1.782837 a 1.2562425,1.3934247 0 0 0 1.255737,-1.39371 1.2562425,1.3934247 0 0 0 -1.255737,-1.39268 z m -3.924308,11.18795 v 0.005 a 1.2562425,1.3934247 0 0 0 -1.159103,1.38906 1.2562425,1.3934247 0 0 0 1.159103,1.38958 v 0.004 h 2.888712 a 1.2562425,1.3934247 0 0 0 1.256254,-1.3932 1.2562425,1.3934247 0 0 0 -1.256254,-1.39371 z" />
                                        </g>
                                    </svg>
                                </div>

                                <h1 style="margin:20px 0 8px;font-size:30px;line-height:1.2;font-weight:700;color:#102344;">
                                    Verifikasi login Anda
                                </h1>
                                <p style="margin:0;font-size:15px;line-height:1.8;color:#5d6b82;">
                                    Halo {{ $user->name ?: $user->email }}, gunakan kode OTP berikut untuk melanjutkan login ke akun Runex Anda.
                                </p>
                            </div>

                            <div style="padding:22px 32px 0;">
                                <div style="border-radius:24px;background:linear-gradient(135deg,#1d2c86 0%,#4c1d95 45%,#c1121f 100%);padding:1px;">
                                    <div style="border-radius:23px;background:linear-gradient(180deg,#eff5ff 0%,#fff6f7 100%);padding:24px 18px;text-align:center;">
                                        <div style="margin:0 0 8px;font-size:11px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:#7c3aed;">
                                            One-Time Password
                                        </div>
                                        <div style="font-size:38px;line-height:1;font-weight:800;letter-spacing:12px;color:#183153;">
                                            {{ $code }}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div style="padding:22px 32px 6px;">
                                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;">
                                    <tr>
                                        <td style="width:50%;padding:0 6px 0 0;">
                                            <div style="border-radius:18px;background:#f6f8fc;border:1px solid #e5ebf4;padding:14px 16px;">
                                                <div style="font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#7b8aa5;margin:0 0 6px;">
                                                    Masa Berlaku
                                                </div>
                                                <div style="font-size:18px;font-weight:700;color:#102344;">
                                                    {{ $expiresInMinutes }} menit
                                                </div>
                                            </div>
                                        </td>
                                        <td style="width:50%;padding:0 0 0 6px;">
                                            <div style="border-radius:18px;background:#fff4f4;border:1px solid #ffd5d5;padding:14px 16px;">
                                                <div style="font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#c2410c;margin:0 0 6px;">
                                                    Penting
                                                </div>
                                                <div style="font-size:14px;line-height:1.5;font-weight:700;color:#991b1b;">
                                                    Jangan bagikan kode ini.
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                </table>
                            </div>

                            <div style="padding:14px 32px 32px;">
                                <p style="margin:0 0 14px;font-size:14px;line-height:1.8;color:#5d6b82;">
                                    Jika Anda tidak merasa melakukan login, abaikan email ini atau segera ubah kredensial akun Anda.
                                </p>
                                <p style="margin:0;font-size:12px;line-height:1.7;color:#8a97ab;">
                                    Email ini dikirim otomatis oleh sistem Runex.
                                </p>
                            </div>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
