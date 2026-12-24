import { FormEvent, useState } from 'react';
import { Eye, EyeOff, LockKeyhole } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { adminAuthService } from '@/services/adminAuthService';
import { ApiError } from '@/services/apiClient';

export default function AdminChangePasswordPage() {
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const passwordPolicy =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (!passwordPolicy.test(newPassword)) {
      setError(
        'رمز جدید باید حداقل ۸ کاراکتر و شامل حروف بزرگ، حروف کوچک، عدد و کاراکتر ویژه باشد.'
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('تکرار رمز جدید با رمز جدید یکسان نیست.');
      return;
    }

    setLoading(true);

    try {
      await adminAuthService.changePassword({
        currentPassword,
        newPassword,
      });

      setSuccess('رمز عبور با موفقیت تغییر کرد. در حال ورود به پنل مدیریت...');

      setTimeout(() => {
        navigate('/admindashboard/setup-2fa', { replace: true });
      }, 700);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('خطایی در تغییر رمز رخ داد. دوباره تلاش کنید.');
      }
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    'w-full rounded-xl border border-silver-700 bg-black px-4 py-3 pl-12 text-silver-50 outline-none transition focus:border-silver-400 disabled:opacity-50';

  function EyeButton({
    visible,
    onClick,
    label,
  }: {
    visible: boolean;
    onClick: () => void;
    label: string;
  }) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={loading}
        aria-label={label}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-silver-400 transition hover:text-silver-100 disabled:opacity-50"
      >
        {visible ? (
          <EyeOff size={20} strokeWidth={1.8} />
        ) : (
          <Eye size={20} strokeWidth={1.8} />
        )}
      </button>
    );
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-black px-6 py-12 text-silver-50 flex items-center justify-center"
    >
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-silver-700 bg-silver-950/60">
            <LockKeyhole size={26} strokeWidth={1.6} />
          </div>

          <h1 className="text-3xl font-bold">تغییر رمز عبور</h1>

          <p className="mt-2 text-sm leading-6 text-silver-400">
            برای ادامه استفاده از پنل مدیریت، باید رمز موقت خود را تغییر دهید.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-silver-800 bg-silver-950/40 p-6 shadow-xl"
        >
          <div className="space-y-5">
            <div>
              <label
                htmlFor="current-password"
                className="mb-2 block text-sm text-silver-300"
              >
                رمز عبور فعلی
              </label>

              <div className="relative">
                <input
                  id="current-password"
                  type={showCurrent ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  disabled={loading}
                  required
                  className={inputClass}
                  dir="ltr"
                />

                <EyeButton
                  visible={showCurrent}
                  onClick={() => setShowCurrent((value) => !value)}
                  label={showCurrent ? 'مخفی کردن رمز' : 'نمایش رمز'}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="new-password"
                className="mb-2 block text-sm text-silver-300"
              >
                رمز عبور جدید
              </label>

              <div className="relative">
                <input
                  id="new-password"
                  type={showNew ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  disabled={loading}
                  required
                  className={inputClass}
                  dir="ltr"
                />

                <EyeButton
                  visible={showNew}
                  onClick={() => setShowNew((value) => !value)}
                  label={showNew ? 'مخفی کردن رمز جدید' : 'نمایش رمز جدید'}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="confirm-password"
                className="mb-2 block text-sm text-silver-300"
              >
                تکرار رمز عبور جدید
              </label>

              <div className="relative">
                <input
                  id="confirm-password"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  disabled={loading}
                  required
                  className={inputClass}
                  dir="ltr"
                />

                <EyeButton
                  visible={showConfirm}
                  onClick={() => setShowConfirm((value) => !value)}
                  label={
                    showConfirm
                      ? 'مخفی کردن تکرار رمز'
                      : 'نمایش تکرار رمز'
                  }
                />
              </div>
            </div>

            <div className="rounded-xl border border-silver-800 bg-black/40 px-4 py-3 text-xs leading-6 text-silver-400">
              رمز جدید باید حداقل ۸ کاراکتر و شامل حروف بزرگ، حروف کوچک، عدد و
              کاراکتر ویژه باشد.
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-900/70 bg-red-950/30 px-4 py-3 text-sm text-red-300"
              >
                {error}
              </div>
            )}

            {success && (
              <div
                role="status"
                className="rounded-xl border border-emerald-900/70 bg-emerald-950/30 px-4 py-3 text-sm text-emerald-300"
              >
                {success}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-silver-100 px-4 py-3 font-semibold text-black transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? 'در حال تغییر رمز...' : 'تغییر رمز و ادامه'}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
