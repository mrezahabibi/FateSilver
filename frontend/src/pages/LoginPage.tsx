import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  MessageSquareText,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { adminAuthService } from '@/services/adminAuthService';
import { ApiError } from '@/services/apiClient';

type MfaMethod = 'sms' | 'totp';

export default function LoginPage() {
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const [captchaId, setCaptchaId] = useState('');
  const [captchaDisplayCode, setCaptchaDisplayCode] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaLoading, setCaptchaLoading] = useState(true);

  const [requires2FA, setRequires2FA] = useState(false);
  const [mfaMethods, setMfaMethods] = useState({
    sms: false,
    totp: false,
  });
  const [mfaMethod, setMfaMethod] = useState<MfaMethod>('totp');
  const [mobile, setMobile] = useState<string | null>(null);

  const [smsSent, setSmsSent] = useState(false);
  const [code, setCode] = useState('');

  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [sendingSms, setSendingSms] = useState(false);
  const [error, setError] = useState('');

  async function loadCaptcha() {
    setCaptchaLoading(true);

    try {
      const result = await adminAuthService.getCaptcha();

      setCaptchaId(result.id);
      setCaptchaDisplayCode(result.code);
      setCaptchaInput('');
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('دریافت کد امنیتی انجام نشد.');
      }
    } finally {
      setCaptchaLoading(false);
    }
  }

  useEffect(() => {
    void loadCaptcha();
  }, []);

  function goToAfterMfa(mustChangePassword: boolean) {
    if (mustChangePassword) {
      navigate('/admindashboard/change-password', { replace: true });
      return;
    }

    navigate('/admindashboard', { replace: true });
  }

  async function handleCredentialsSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError('');

    if (!captchaId || !captchaDisplayCode) {
      setError('کد امنیتی هنوز آماده نیست.');
      return;
    }

    if (!captchaInput.trim()) {
      setError('کد امنیتی را وارد کنید.');
      return;
    }

    setLoading(true);

    try {
      const result = await adminAuthService.login({
        identifier: identifier.trim(),
        password,
        captchaId,
        captchaCode: captchaInput.trim(),
      });

      if (result.requires2FASetup) {
        navigate('/admindashboard/setup-2fa', {
          replace: true,
        });
        return;
      }

      if (result.requires2FA) {
        const methods = {
          sms: result.mfaMethods?.sms === true,
          totp: result.mfaMethods?.totp === true,
        };

        setMfaMethods(methods);
        setMobile(result.mobile ?? null);
        setSmsSent(false);
        setCode('');

        if (methods.sms && !methods.totp) {
          setMfaMethod('sms');
        } else {
          setMfaMethod('totp');
        }

        setRequires2FA(true);
        return;
      }

      goToAfterMfa(result.mustChangePassword);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('خطایی در ورود رخ داد. دوباره تلاش کنید.');
      }

      await loadCaptcha();
    } finally {
      setLoading(false);
    }
  }

  async function handleSendSms() {
    setError('');
    setSendingSms(true);

    try {
      await adminAuthService.sendSmsOtp();

      setSmsSent(true);
      setCode('');
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError(
          'ارسال کد پیامکی انجام نشد. دوباره تلاش کنید.'
        );
      }
    } finally {
      setSendingSms(false);
    }
  }

  async function handleMfaSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError('');

    if (mfaMethod === 'sms' && !smsSent) {
      setError('ابتدا روی «ارسال کد» بزنید.');
      return;
    }

    if (!/^\d{6}$/.test(code)) {
      setError('کد تأیید باید ۶ رقمی باشد.');
      return;
    }

    setLoading(true);

    try {
      const result = await adminAuthService.verifyMfa(
        mfaMethod,
        code
      );

      if (!result.verified) {
        setError('کد احراز هویت صحیح نیست.');
        return;
      }

      goToAfterMfa(result.mustChangePassword);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError(
          'کد احراز هویت صحیح نیست. دوباره تلاش کنید.'
        );
      }
    } finally {
      setLoading(false);
    }
  }

  function handleMethodChange(method: MfaMethod) {
    setMfaMethod(method);
    setCode('');
    setError('');

    if (method === 'sms') {
      setSmsSent(false);
    }
  }

  function handleBackToLogin() {
    setRequires2FA(false);
    setMfaMethods({
      sms: false,
      totp: false,
    });
    setMfaMethod('totp');
    setMobile(null);
    setSmsSent(false);
    setCode('');
    setError('');
  }

  const hasMultipleMethods =
    mfaMethods.sms && mfaMethods.totp;

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-black px-6 py-12 text-silver-50 flex items-center justify-center"
    >
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-silver-800 bg-silver-950/40">
            {requires2FA ? (
              <ShieldCheck
                className="h-7 w-7 text-silver-200"
              />
            ) : (
              <Smartphone
                className="h-7 w-7 text-silver-200"
              />
            )}
          </div>

          <h1 className="text-3xl font-bold">
            {requires2FA
              ? 'احراز هویت'
              : 'ورود مدیریت'}
          </h1>

          <p className="mt-2 text-sm text-silver-400">
            {requires2FA
              ? 'روش احراز هویت را انتخاب کنید'
              : 'ورود به پنل مدیریت FateSilver'}
          </p>
        </div>

        {!requires2FA ? (
          <form
            onSubmit={handleCredentialsSubmit}
            className="rounded-2xl border border-silver-800 bg-silver-950/40 p-6 shadow-xl"
          >
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="admin-identifier"
                  className="mb-2 block text-sm text-silver-300"
                >
                  کد ملی
                </label>

                <input
                  id="admin-identifier"
                  type="text"
                  inputMode="numeric"
                  autoComplete="username"
                  value={identifier}
                  onChange={(event) =>
                    setIdentifier(
                      event.target.value
                        .replace(/\D/g, '')
                        .slice(0, 10)
                    )
                  }
                  disabled={loading}
                  required
                  className="w-full rounded-xl border border-silver-700 bg-black px-4 py-3 text-silver-50 outline-none transition focus:border-silver-400"
                  dir="ltr"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-2 block text-sm text-silver-300"
                >
                  رمز عبور
                </label>

                <div className="relative">
                  <input
                    id="admin-password"
                    type={
                      showPassword
                        ? 'text'
                        : 'password'
                    }
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) =>
                      setPassword(event.target.value)
                    }
                    disabled={loading}
                    required
                    className="w-full rounded-xl border border-silver-700 bg-black px-4 py-3 pl-12 text-silver-50 outline-none transition focus:border-silver-400"
                    dir="ltr"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword(
                        (value) => !value
                      )
                    }
                    disabled={loading}
                    aria-label={
                      showPassword
                        ? 'مخفی کردن رمز عبور'
                        : 'نمایش رمز عبور'
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-silver-400 transition hover:text-silver-100 disabled:opacity-50"
                  >
                    {showPassword ? (
                      <EyeOff
                        size={20}
                        strokeWidth={1.8}
                      />
                    ) : (
                      <Eye
                        size={20}
                        strokeWidth={1.8}
                      />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="admin-captcha-input"
                    className="text-sm text-silver-300"
                  >
                    کد امنیتی
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      void loadCaptcha();
                    }}
                    disabled={
                      captchaLoading || loading
                    }
                    className="inline-flex items-center gap-1.5 text-xs text-silver-400 transition hover:text-silver-100 disabled:opacity-50"
                  >
                    <RefreshCw
                      size={14}
                      className={
                        captchaLoading
                          ? 'animate-spin'
                          : ''
                      }
                    />
                    کد جدید
                  </button>
                </div>

                <div
                  className="mb-3 flex h-14 items-center justify-center rounded-xl border border-silver-700 bg-white px-4 text-2xl font-bold tracking-[0.35em] text-black select-none"
                  dir="ltr"
                  aria-label="کد امنیتی"
                >
                  {captchaLoading
                    ? '------'
                    : captchaDisplayCode ||
                      '------'}
                </div>

                <input
                  id="admin-captcha-input"
                  type="text"
                  inputMode="text"
                  autoComplete="off"
                  maxLength={6}
                  value={captchaInput}
                  onChange={(event) =>
                    setCaptchaInput(
                      event.target.value
                        .toUpperCase()
                        .replace(/[^A-Z0-9]/g, '')
                        .slice(0, 6)
                    )
                  }
                  disabled={
                    captchaLoading || loading
                  }
                  required
                  placeholder="کد بالا را وارد کنید"
                  dir="ltr"
                  className="w-full rounded-xl border border-silver-700 bg-black px-4 py-3 text-center tracking-[0.25em] text-silver-50 outline-none transition focus:border-silver-400"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-900/70 bg-red-950/30 px-4 py-3 text-sm text-red-300"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={
                  loading ||
                  captchaLoading ||
                  identifier.trim().length !==
                    10 ||
                  !password ||
                  !captchaId ||
                  captchaInput.length !== 6
                }
                className="w-full rounded-xl bg-silver-100 px-4 py-3 font-semibold text-black transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading
                  ? 'در حال ورود...'
                  : 'ورود'}
              </button>
            </div>
          </form>
        ) : (
          <form
            onSubmit={handleMfaSubmit}
            className="rounded-2xl border border-silver-800 bg-silver-950/40 p-6 shadow-xl"
          >
            <div className="space-y-5">
              {hasMultipleMethods && (
                <div>
                  <label className="mb-2 block text-sm text-silver-300">
                    روش احراز هویت
                  </label>

                  <div className="grid grid-cols-2 overflow-hidden rounded-xl border border-silver-700">
                    <button
                      type="button"
                      onClick={() =>
                        handleMethodChange('sms')
                      }
                      disabled={
                        loading || sendingSms
                      }
                      className={`flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition ${
                        mfaMethod === 'sms'
                          ? 'bg-white text-black'
                          : 'bg-black text-silver-300 hover:bg-silver-900'
                      }`}
                    >
                      <MessageSquareText
                        size={17}
                      />
                      پیامک
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleMethodChange('totp')
                      }
                      disabled={
                        loading || sendingSms
                      }
                      className={`flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition ${
                        mfaMethod === 'totp'
                          ? 'bg-white text-black'
                          : 'bg-black text-silver-300 hover:bg-silver-900'
                      }`}
                    >
                      <ShieldCheck size={17} />
                      Authenticator
                    </button>
                  </div>
                </div>
              )}

              {mfaMethod === 'sms' ? (
                <>
                  <div className="rounded-xl border border-silver-800 bg-black/50 p-4">
                    <div className="text-sm text-silver-300">
                      کد تأیید از طریق پیامک ارسال می‌شود.
                    </div>

                    {mobile && (
                      <div
                        className="mt-2 text-sm font-medium text-silver-100"
                        dir="ltr"
                      >
                        {mobile}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      void handleSendSms()
                    }
                    disabled={
                      sendingSms || loading
                    }
                    className="w-full rounded-xl border border-silver-600 bg-black px-4 py-3 font-medium text-silver-100 transition hover:bg-silver-900 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {sendingSms
                      ? 'در حال ارسال...'
                      : 'ارسال کد'}
                  </button>

                  {smsSent && (
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-900/60 bg-emerald-950/20 px-4 py-3 text-sm text-emerald-300">
                      <Check size={17} />
                      کد تأیید ارسال شد.
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="admin-mfa-code"
                      className="mb-2 block text-sm text-silver-300"
                    >
                      کد را وارد کنید
                    </label>

                    <input
                      id="admin-mfa-code"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      value={code}
                      onChange={(event) =>
                        setCode(
                          event.target.value
                            .replace(/\D/g, '')
                            .slice(0, 6)
                        )
                      }
                      disabled={
                        !smsSent || loading
                      }
                      required
                      className="w-full rounded-xl border border-silver-700 bg-black px-4 py-4 text-center text-2xl tracking-[0.5em] text-silver-50 outline-none transition focus:border-silver-400 disabled:opacity-50"
                      dir="ltr"
                    />
                  </div>
                </>
              ) : (
                <div>
                  <label
                    htmlFor="admin-mfa-code"
                    className="mb-2 block text-sm text-silver-300"
                  >
                    کد را وارد کنید
                  </label>

                  <input
                    id="admin-mfa-code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={code}
                    onChange={(event) =>
                      setCode(
                        event.target.value
                          .replace(/\D/g, '')
                          .slice(0, 6)
                      )
                    }
                    disabled={loading}
                    required
                    autoFocus
                    className="w-full rounded-xl border border-silver-700 bg-black px-4 py-4 text-center text-2xl tracking-[0.5em] text-silver-50 outline-none transition focus:border-silver-400"
                    dir="ltr"
                  />

                  <p className="mt-2 text-xs text-silver-500">
                    کد ۶ رقمی فعلی برنامه
                    Authenticator را وارد کنید.
                  </p>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-900/70 bg-red-950/30 px-4 py-3 text-sm text-red-300"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={
                  loading ||
                  (mfaMethod === 'sms' &&
                    !smsSent) ||
                  code.length !== 6
                }
                className="w-full rounded-xl bg-silver-100 px-4 py-3 font-semibold text-black transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading
                  ? 'در حال تأیید...'
                  : 'تأیید و ورود'}
              </button>

              <button
                type="button"
                onClick={handleBackToLogin}
                disabled={
                  loading || sendingSms
                }
                className="mx-auto flex items-center gap-2 text-sm text-silver-500 transition hover:text-silver-200 disabled:opacity-50"
              >
                <ArrowRight size={16} />
                بازگشت
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
