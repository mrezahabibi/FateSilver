import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { ShieldCheck, Smartphone, Copy, CheckCircle2 } from 'lucide-react';
import { adminAuthService } from '@/services/adminAuthService';

export default function AdminSetup2FAPage() {
  const navigate = useNavigate();

  const [otpauthUrl, setOtpauthUrl] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadSetup = async () => {
      try {
        const result = await adminAuthService.setup2FA();
        setOtpauthUrl(result.otpauthUrl);
      } catch (err: unknown) {
        setError(
          err instanceof Error
            ? err.message
            : 'خطا در راه‌اندازی احراز هویت دومرحله‌ای.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadSetup();
  }, []);

  const handleCopy = async () => {
    if (!otpauthUrl) return;

    try {
      await navigator.clipboard.writeText(otpauthUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('کپی کردن کد انجام نشد.');
    }
  };

  const handleVerify = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!/^\d{6}$/.test(code)) {
      setError('کد احراز هویت باید ۶ رقمی باشد.');
      return;
    }

    setError('');
    setVerifying(true);

    try {
      await adminAuthService.verify2FA(code);
      navigate('/admindashboard', { replace: true });
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'کد واردشده صحیح نیست.'
      );
    } finally {
      setVerifying(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-black flex items-center justify-center px-4">
        <div className="text-center text-white">
          <ShieldCheck className="mx-auto mb-4 h-12 w-12" />
          <p className="text-sm text-zinc-400">
            در حال آماده‌سازی احراز هویت دومرحله‌ای...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black text-white px-4 py-10" dir="rtl">
      <div className="mx-auto w-full max-w-lg">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl sm:p-8">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900">
              <ShieldCheck className="h-7 w-7" />
            </div>

            <h1 className="text-2xl font-bold">
              فعال‌سازی احراز هویت دومرحله‌ای
            </h1>

            <p className="mt-3 text-sm leading-6 text-zinc-400">
              برای امنیت بیشتر پنل مدیریت، حساب خود را به برنامه Authenticator
              متصل کنید.
            </p>
          </div>

          {error && (
            <div className="mb-6 rounded-xl border border-red-900/60 bg-red-950/30 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          <div className="space-y-6">
            <div>
              <div className="mb-3 flex items-center gap-2 text-sm font-medium">
                <Smartphone className="h-4 w-4" />
                مرحله ۱ — اسکن QR Code
              </div>

              <div className="flex justify-center rounded-2xl bg-white p-6">
                {otpauthUrl && (
                  <QRCodeSVG
                    value={otpauthUrl}
                    size={220}
                    level="M"
                    includeMargin
                  />
                )}
              </div>

              <p className="mt-3 text-center text-xs leading-5 text-zinc-500">
                Google Authenticator یا Microsoft Authenticator را باز کنید و
                این QR Code را اسکن کنید.
              </p>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
              <div className="mb-2 text-xs text-zinc-500">
                اگر امکان اسکن QR ندارید، لینک زیر را دستی وارد کنید:
              </div>

              <div className="flex items-center gap-2">
                <input
                  value={otpauthUrl}
                  readOnly
                  dir="ltr"
                  className="min-w-0 flex-1 rounded-lg border border-zinc-700 bg-black px-3 py-2 text-xs text-zinc-300 outline-none"
                />

                <button
                  type="button"
                  onClick={handleCopy}
                  className="rounded-lg border border-zinc-700 bg-zinc-800 p-2 hover:bg-zinc-700"
                  aria-label="کپی لینک"
                >
                  {copied ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <form onSubmit={handleVerify}>
              <label className="mb-3 block text-sm font-medium">
                مرحله ۲ — کد ۶ رقمی Authenticator
              </label>

              <input
                value={code}
                onChange={(event) =>
                  setCode(event.target.value.replace(/\D/g, '').slice(0, 6))
                }
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="••••••"
                dir="ltr"
                className="w-full rounded-xl border border-zinc-700 bg-black px-4 py-4 text-center text-2xl tracking-[0.5em] outline-none transition focus:border-zinc-400"
              />

              <button
                type="submit"
                disabled={verifying || code.length !== 6}
                className="mt-4 w-full rounded-xl bg-white px-4 py-3 font-medium text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {verifying ? 'در حال تأیید...' : 'تأیید و فعال‌سازی'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
