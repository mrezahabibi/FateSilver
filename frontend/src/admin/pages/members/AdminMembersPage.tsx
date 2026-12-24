import {
  FormEvent,
  useEffect,
  useState,
} from 'react';

import {
  Check,
  KeyRound,
  MoreHorizontal,
  Plus,
  Shield,
  ShieldCheck,
  ShieldOff,
  Smartphone,
  Trash2,
  UserCog,
  UserRound,
  Users,
  X,
} from 'lucide-react';

import DatePicker from 'react-multi-date-picker';
import DateObject from 'react-date-object';
import persian from 'react-date-object/calendars/persian';
import persian_fa from 'react-date-object/locales/persian_fa';

import {
  adminMembersService,
  type AdminMember,
  type UpdateAdminMemberPayload,
} from '@/services/adminMembersService';

import {
  adminAuthService,
} from '@/services/adminAuthService';

import { ApiError } from '@/services/apiClient';

const questionOptions = [
  {
    value: 'favorite_instrument',
    label: 'ساز مورد علاقه شما چیست؟',
  },
  {
    value: 'pet_name',
    label: 'نام حیوان خانگی شما چیست؟',
  },
  {
    value: 'mom_date_of_birth',
    label: 'تاریخ تولد مادر شما چیست؟',
  },
] as const;

const passwordPolicy =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;

const lettersOnly =
  /^[\p{L}]{3,}$/u;

function normalizeMobile(value: string) {
  const raw = value
    .trim()
    .replace(/[\s()-]/g, '');

  if (raw.startsWith('+98')) {
    return `0${raw.slice(3)}`;
  }

  if (raw.startsWith('98') && raw.length === 12) {
    return `0${raw.slice(2)}`;
  }

  if (raw.startsWith('9') && raw.length === 10) {
    return `0${raw}`;
  }

  return raw;
}

function formatMobile(value: string | null) {
  if (!value) return 'ثبت نشده';
  return value;
}

function roleLabel(role: string) {
  return role === 'administrator'
    ? 'Administrator'
    : 'مدیر';
}

function generatePassword() {
  const chars =
    'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';

  const pick = (source: string) =>
    source[
      Math.floor(
        Math.random() * source.length
      )
    ];

  let password =
    pick('ABCDEFGHIJKLMNOPQRSTUVWXYZ') +
    pick('abcdefghijklmnopqrstuvwxyz') +
    pick('0123456789') +
    pick('!@#$%');

  while (password.length < 12) {
    password += pick(chars);
  }

  return password
    .split('')
    .sort(() => Math.random() - 0.5)
    .join('');
}

export default function AdminMembersPage() {
  const [admins, setAdmins] = useState<AdminMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [currentRole, setCurrentRole] = useState<string | null>(
    null
  );

  const [showCreateForm, setShowCreateForm] =
    useState(false);
  const [creating, setCreating] = useState(false);

  const [openActionsId, setOpenActionsId] =
    useState<string | null>(null);

  const [editingAdmin, setEditingAdmin] =
    useState<AdminMember | null>(null);

  const [resetAdmin, setResetAdmin] =
    useState<AdminMember | null>(null);

  const [deleteAdmin, setDeleteAdmin] =
    useState<AdminMember | null>(null);

  const [savingEdit, setSavingEdit] = useState(false);
  const [resettingPassword, setResettingPassword] =
    useState(false);
  const [deleting, setDeleting] = useState(false);

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [temporaryPassword, setTemporaryPassword] =
    useState('');

  const [questionKey, setQuestionKey] =
    useState<
      (typeof questionOptions)[number]['value']
    >('favorite_instrument');

  const [securityAnswer, setSecurityAnswer] =
    useState('');

  const [selectedMomDate, setSelectedMomDate] =
    useState<DateObject | null>(null);

  const [createMobile, setCreateMobile] =
    useState('');

  const [createSmsEnabled, setCreateSmsEnabled] =
    useState(false);

  const [editMobile, setEditMobile] =
    useState('');

  const [editSmsEnabled, setEditSmsEnabled] =
    useState(false);

  const [editTotpEnabled, setEditTotpEnabled] =
    useState(false);

  const [editIsActive, setEditIsActive] =
    useState(true);

  const [editRole, setEditRole] =
    useState<'admin' | 'administrator'>('admin');

  const [resetPassword, setResetPassword] =
    useState('');

  const [resetMustChange, setResetMustChange] =
    useState(true);

  async function loadAdmins() {
    setLoading(true);
    setError('');

    try {
      const response =
        await adminMembersService.list();

      setAdmins(response.admins);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError(
          'خطایی در دریافت فهرست مدیران رخ داد.'
        );
      }
    } finally {
      setLoading(false);
    }
  }

  async function loadCurrentRole() {
    try {
      const response =
        await adminAuthService.me();

      setCurrentRole(
        response.admin?.role ?? null
      );
    } catch {
      setCurrentRole(null);
    }
  }

  useEffect(() => {
    void Promise.all([
      loadAdmins(),
      loadCurrentRole(),
    ]);
  }, []);

  const isAdministrator =
    currentRole === 'administrator';

  function resetCreateForm() {
    setUsername('');
    setEmail('');
    setTemporaryPassword('');
    setQuestionKey(
      'favorite_instrument'
    );
    setSecurityAnswer('');
    setSelectedMomDate(null);
    setCreateMobile('');
    setCreateSmsEnabled(false);
  }

  function closeCreateForm() {
    if (creating) return;

    setShowCreateForm(false);
    resetCreateForm();
    setError('');
  }

  function handleSecurityAnswerChange(
    value: string
  ) {
    if (
      questionKey ===
      'mom_date_of_birth'
    ) {
      return;
    }

    setSecurityAnswer(
      value.replace(
        /[^\p{L}]/gu,
        ''
      )
    );
  }

  function handleQuestionChange(
    value:
      (typeof questionOptions)[number]['value']
  ) {
    setQuestionKey(value);
    setSecurityAnswer('');
    setSelectedMomDate(null);
    setError('');
  }

  async function handleCreate(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!isAdministrator) {
      setError(
        'فقط Administrator می‌تواند مدیر جدید اضافه کند.'
      );
      return;
    }

    setError('');
    setSuccess('');

    const normalizedUsername =
      username.trim();

    const normalizedEmail =
      email.trim().toLowerCase();

    const normalizedMobile =
      normalizeMobile(createMobile);

    const normalizedSecurityAnswer =
      securityAnswer
        .trim()
        .replace(
          /[۰-۹]/g,
          (digit) =>
            String(
              '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)
            )
        );

    if (
      !/^\d{10}$/.test(
        normalizedUsername
      )
    ) {
      setError(
        'کد ملی باید دقیقاً ۱۰ رقم باشد.'
      );
      return;
    }

    if (!normalizedEmail) {
      setError(
        'ایمیل الزامی است.'
      );
      return;
    }

    if (
      !passwordPolicy.test(
        temporaryPassword
      )
    ) {
      setError(
        'رمز موقت باید حداقل ۸ کاراکتر و شامل حروف بزرگ، حروف کوچک، عدد و کاراکتر ویژه باشد.'
      );
      return;
    }

    if (
      normalizedMobile &&
      !/^09\d{9}$/.test(
        normalizedMobile
      )
    ) {
      setError(
        'شماره موبایل معتبر نیست.'
      );
      return;
    }

    if (
      createSmsEnabled &&
      !/^09\d{9}$/.test(
        normalizedMobile
      )
    ) {
      setError(
        'برای فعال‌سازی SMS OTP شماره موبایل معتبر وارد کنید.'
      );
      return;
    }

    if (
      questionKey ===
      'mom_date_of_birth'
    ) {
      if (
        !/^\d{4}\/\d{2}\/\d{2}$/.test(
          normalizedSecurityAnswer
        )
      ) {
        setError(
          'تاریخ تولد مادر را از تقویم انتخاب کنید.'
        );
        return;
      }
    } else {
      if (
        !lettersOnly.test(
          normalizedSecurityAnswer
        )
      ) {
        setError(
          'پاسخ سؤال باید فقط شامل حروف و حداقل ۳ حرف باشد.'
        );
        return;
      }
    }

    setCreating(true);

    try {
      await adminMembersService.create({
        username:
          normalizedUsername,
        email:
          normalizedEmail,
        temporaryPassword,
        questionKey,
        securityAnswer:
          normalizedSecurityAnswer,
        mobile:
          normalizedMobile || undefined,
        smsOtpEnabled:
          createSmsEnabled,
      });

      setSuccess(
        'مدیر جدید با موفقیت ایجاد شد.'
      );

      resetCreateForm();
      await loadAdmins();

      window.setTimeout(() => {
        setShowCreateForm(false);
        setSuccess('');
      }, 1200);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError(
          'خطایی در ایجاد مدیر جدید رخ داد.'
        );
      }
    } finally {
      setCreating(false);
    }
  }

  function openEdit(admin: AdminMember) {
    setOpenActionsId(null);
    setEditingAdmin(admin);

    setEditMobile(
      admin.mobile ?? ''
    );
    setEditSmsEnabled(
      admin.sms_otp_enabled
    );
    setEditTotpEnabled(
      admin.two_factor_enabled
    );
    setEditIsActive(
      admin.is_active
    );
    setEditRole(
      admin.role === 'administrator'
        ? 'administrator'
        : 'admin'
    );

    setError('');
    setSuccess('');
  }

  async function handleSaveEdit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!editingAdmin) return;

    if (!isAdministrator) {
      setError(
        'فقط Administrator می‌تواند حساب مدیران را ویرایش کند.'
      );
      return;
    }

    setError('');
    setSuccess('');
    setSavingEdit(true);

    const mobile =
      normalizeMobile(editMobile);

    if (
      mobile &&
      !/^09\d{9}$/.test(mobile)
    ) {
      setError(
        'شماره موبایل معتبر نیست.'
      );
      setSavingEdit(false);
      return;
    }

    if (
      editSmsEnabled &&
      !/^09\d{9}$/.test(mobile)
    ) {
      setError(
        'برای فعال‌سازی SMS OTP شماره موبایل معتبر لازم است.'
      );
      setSavingEdit(false);
      return;
    }

    const payload: UpdateAdminMemberPayload = {
      mobile,
      smsOtpEnabled: editSmsEnabled,
      twoFactorEnabled: editTotpEnabled,
      ...(editingAdmin.role !== 'administrator'
        ? {
            isActive: editIsActive,
            role: editRole,
          }
        : {}),
    };

    try {
      const response =
        await adminMembersService.update(
          editingAdmin.id,
          payload
        );

      setAdmins(
        (current) =>
          current.map(
            (admin) =>
              admin.id ===
              editingAdmin.id
                ? response.admin
                : admin
          )
      );

      setSuccess(
        'اطلاعات مدیر با موفقیت به‌روزرسانی شد.'
      );

      setEditingAdmin(null);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(
          'ویرایش مدیر انجام نشد.'
        );
      }
    } finally {
      setSavingEdit(false);
    }
  }

  function openResetPassword(
    admin: AdminMember
  ) {
    setOpenActionsId(null);
    setResetAdmin(admin);
    setResetPassword('');
    setResetMustChange(true);
    setError('');
    setSuccess('');
  }

  async function handleResetPassword(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!resetAdmin) return;

    if (!isAdministrator) {
      setError(
        'فقط Administrator می‌تواند رمز مدیران را بازنشانی کند.'
      );
      return;
    }

    if (
      !passwordPolicy.test(
        resetPassword
      )
    ) {
      setError(
        'رمز جدید باید حداقل ۸ کاراکتر و شامل حروف بزرگ، حروف کوچک، عدد و کاراکتر ویژه باشد.'
      );
      return;
    }

    setResettingPassword(true);
    setError('');
    setSuccess('');

    try {
      await adminMembersService.resetPassword(
        resetAdmin.id,
        {
          temporaryPassword:
            resetPassword,
          mustChangePassword:
            resetMustChange,
        }
      );

      setAdmins(
        (current) =>
          current.map(
            (admin) =>
              admin.id ===
              resetAdmin.id
                ? {
                    ...admin,
                    must_change_password:
                      resetMustChange,
                  }
                : admin
          )
      );

      setSuccess(
        'رمز عبور با موفقیت بازنشانی شد.'
      );

      setResetAdmin(null);
      setResetPassword('');
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError(
          'بازنشانی رمز عبور انجام نشد.'
        );
      }
    } finally {
      setResettingPassword(false);
    }
  }

  async function handleToggleActive(
    admin: AdminMember
  ) {
    setOpenActionsId(null);

    if (!isAdministrator) {
      setError(
        'فقط Administrator می‌تواند وضعیت مدیران را تغییر دهد.'
      );
      return;
    }

    if (
      admin.role ===
      'administrator'
    ) {
      setError(
        'وضعیت Administrator قابل تغییر نیست.'
      );
      return;
    }

    try {
      const response =
        await adminMembersService.update(
          admin.id,
          {
            isActive:
              !admin.is_active,
          }
        );

      setAdmins(
        (current) =>
          current.map(
            (item) =>
              item.id === admin.id
                ? response.admin
                : item
          )
      );

      setSuccess(
        response.admin.is_active
          ? 'حساب مدیر فعال شد.'
          : 'حساب مدیر غیرفعال شد.'
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError(
          'تغییر وضعیت مدیر انجام نشد.'
        );
      }
    }
  }

  async function handleDelete(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!deleteAdmin) return;

    if (!isAdministrator) {
      setError(
        'فقط Administrator می‌تواند مدیر را حذف کند.'
      );
      return;
    }

    setDeleting(true);
    setError('');
    setSuccess('');

    try {
      await adminMembersService.delete(
        deleteAdmin.id
      );

      setAdmins(
        (current) =>
          current.filter(
            (admin) =>
              admin.id !==
              deleteAdmin.id
          )
      );

      setDeleteAdmin(null);
      setSuccess(
        'مدیر با موفقیت حذف شد.'
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError(
          'حذف مدیر انجام نشد.'
        );
      }
    } finally {
      setDeleting(false);
    }
  }

  function closeModal() {
    if (
      creating ||
      savingEdit ||
      resettingPassword ||
      deleting
    ) {
      return;
    }

    setEditingAdmin(null);
    setResetAdmin(null);
    setDeleteAdmin(null);
    setOpenActionsId(null);
    setError('');
  }

  const inputClass =
    'w-full rounded-xl border border-silver-700 bg-black px-4 py-3 text-silver-50 outline-none transition focus:border-silver-400 disabled:opacity-50';

  const selectedQuestion =
    questionOptions.find(
      (question) =>
        question.value ===
        questionKey
    );

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-black px-3 py-6 sm:px-6 sm:py-10 text-silver-50"
    >
      <div className="mx-auto w-full max-w-[1500px]">
        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-silver-700 bg-silver-950/60">
              <Users
                size={24}
                strokeWidth={1.6}
              />
            </div>

            <h1 className="text-3xl font-bold">
              مدیریت مدیران
            </h1>

            <p className="mt-2 text-sm text-silver-400">
              مدیریت حساب‌های دسترسی به پنل مدیریت FateSilver
            </p>
          </div>

          {isAdministrator && (
            <button
              type="button"
              onClick={() => {
                setError('');
                setSuccess('');
                setShowCreateForm(true);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-silver-100 px-5 py-3 font-semibold text-black transition hover:bg-white"
            >
              <Plus size={19} />
              افزودن مدیر
            </button>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-900/70 bg-red-950/30 px-4 py-3 text-sm leading-6 text-red-300"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-6 flex items-center gap-2 rounded-xl border border-emerald-900/70 bg-emerald-950/20 px-4 py-3 text-sm leading-6 text-emerald-300"
          >
            <Check size={17} />
            {success}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-silver-800 bg-silver-950/40 p-10 text-center text-silver-400">
            در حال دریافت فهرست مدیران...
          </div>
        ) : admins.length === 0 ? (
          <div className="rounded-2xl border border-silver-800 bg-silver-950/40 p-10 text-center text-silver-400">
            هنوز مدیری ثبت نشده است.
          </div>
        ) : (
          <div className="overflow-visible rounded-2xl border border-silver-800 bg-silver-950/40 shadow-xl">
            <div className="space-y-3 p-3 md:hidden">
              {admins.map((admin) => (
                <div
                  key={admin.id}
                  className="rounded-2xl border border-silver-800 bg-black/40 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div
                        className="break-all font-mono text-sm text-silver-100"
                        dir="ltr"
                      >
                        {admin.username}
                      </div>

                      <div
                        className="mt-1 break-all text-xs text-silver-400"
                        dir="ltr"
                      >
                        {admin.email}
                      </div>
                    </div>

                    <span className="shrink-0 rounded-lg border border-silver-700 px-2 py-1 text-[11px] text-silver-300">
                      {roleLabel(admin.role)}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-xl border border-silver-800 bg-black/30 p-3">
                      <div className="text-silver-500">موبایل</div>
                      <div
                        className="mt-1 break-all font-mono text-silver-200"
                        dir="ltr"
                      >
                        {formatMobile(admin.mobile)}
                      </div>
                    </div>

                    <div className="rounded-xl border border-silver-800 bg-black/30 p-3">
                      <div className="text-silver-500">احراز هویت</div>
                      <div className="mt-1">
                        {admin.two_factor_enabled ? (
                          <span className="inline-flex items-center gap-1 text-emerald-400">
                            <ShieldCheck size={14} />
                            Authenticator
                          </span>
                        ) : admin.sms_otp_enabled ? (
                          <span className="text-emerald-400">
                            SMS OTP
                          </span>
                        ) : (
                          <span className="text-amber-400">
                            بدون MFA
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="rounded-xl border border-silver-800 bg-black/30 p-3">
                      <div className="text-silver-500">وضعیت</div>
                      <div className="mt-1">
                        {admin.is_active ? (
                          <span className="text-emerald-400">فعال</span>
                        ) : (
                          <span className="text-red-300">غیرفعال</span>
                        )}
                      </div>
                    </div>

                    <div className="rounded-xl border border-silver-800 bg-black/30 p-3">
                      <div className="text-silver-500">رمز</div>
                      <div className="mt-1">
                        {admin.must_change_password ? (
                          <span className="text-amber-400">
                            نیازمند تغییر
                          </span>
                        ) : (
                          <span className="text-emerald-400">
                            تأیید شده
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 text-xs text-silver-500">
                    آخرین ورود:
                    <span className="mr-1 text-silver-300">
                      {admin.last_login_at
                        ? new Date(
                            admin.last_login_at
                          ).toLocaleString('fa-IR')
                        : 'هنوز وارد نشده'}
                    </span>
                  </div>

                  {isAdministrator && (
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(admin)}
                        className="rounded-xl border border-silver-700 px-3 py-2 text-xs text-silver-200 transition hover:bg-white/5"
                      >
                        ویرایش
                      </button>

                      <button
                        type="button"
                        onClick={() => openResetPassword(admin)}
                        className="rounded-xl border border-silver-700 px-3 py-2 text-xs text-silver-200 transition hover:bg-white/5"
                      >
                        بازنشانی رمز
                      </button>

                      {admin.role !== 'administrator' && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              void handleToggleActive(admin)
                            }
                            className="rounded-xl border border-silver-700 px-3 py-2 text-xs text-silver-200 transition hover:bg-white/5"
                          >
                            {admin.is_active
                              ? 'غیرفعال کردن'
                              : 'فعال کردن'}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setDeleteAdmin(admin);
                              setError('');
                              setSuccess('');
                            }}
                            className="rounded-xl border border-red-900/70 px-3 py-2 text-xs text-red-300 transition hover:bg-red-500/10"
                          >
                            حذف مدیر
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="hidden overflow-visible md:block">
              <div className="overflow-visible">
                <table className="w-full table-fixed text-xs xl:text-sm">
                <thead className="border-b border-silver-800 bg-black/50">
                  <tr className="text-right text-silver-400">
                    <th className="px-2.5 py-3 font-medium">
                      کد ملی
                    </th>
                    <th className="px-2.5 py-3 font-medium">
                      ایمیل
                    </th>
                    <th className="px-2.5 py-3 font-medium">
                      موبایل
                    </th>
                    <th className="px-2.5 py-3 font-medium">
                      دسترسی
                    </th>
                    <th className="px-2.5 py-3 font-medium">
                      احراز هویت
                    </th>
                    <th className="px-2.5 py-3 font-medium">
                      رمز
                    </th>
                    <th className="px-2.5 py-3 font-medium">
                      وضعیت
                    </th>
                    <th className="px-2.5 py-3 font-medium">
                      آخرین ورود
                    </th>
                    <th className="px-2.5 py-3 font-medium">
                      عملیات
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-silver-900">
                  {admins.map(
                    (admin) => (
                      <tr
                        key={admin.id}
                        className="transition hover:bg-white/[0.02]"
                      >
                        <td
                          className="px-2.5 py-3 font-mono text-silver-100 break-all"
                          dir="ltr"
                        >
                          {admin.username}
                        </td>

                        <td
                          className="px-2.5 py-3 text-silver-300"
                          dir="ltr"
                        >
                          {admin.email}
                        </td>

                        <td
                          className="px-2.5 py-3 font-mono text-silver-300"
                          dir="ltr"
                        >
                          {formatMobile(
                            admin.mobile
                          )}
                        </td>

                        <td className="px-2.5 py-3">
                          <span
                            className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1 text-xs ${
                              admin.role ===
                              'administrator'
                                ? 'border-silver-500 bg-white/10 text-silver-50'
                                : 'border-silver-700 text-silver-300'
                            }`}
                          >
                            <UserCog
                              size={14}
                            />
                            {roleLabel(
                              admin.role
                            )}
                          </span>
                        </td>

                        <td className="px-2.5 py-3">
                          <div className="flex flex-wrap gap-2">
                            {admin.sms_otp_enabled && (
                              <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-900/60 bg-emerald-950/20 px-2.5 py-1 text-xs text-emerald-300">
                                <Smartphone size={14} />
                                SMS
                              </span>
                            )}

                            {admin.two_factor_enabled && (
                              <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-900/60 bg-emerald-950/20 px-2.5 py-1 text-xs text-emerald-300">
                                <ShieldCheck
                                  size={14}
                                />
                                Authenticator
                              </span>
                            )}

                            {!admin.sms_otp_enabled &&
                              !admin.two_factor_enabled && (
                                <span className="inline-flex items-center gap-1.5 text-amber-400">
                                  <ShieldOff
                                    size={16}
                                  />
                                  بدون MFA
                                </span>
                              )}
                          </div>
                        </td>

                        <td className="px-2.5 py-3">
                          {admin.must_change_password ? (
                            <span className="text-amber-400">
                              نیازمند تغییر
                            </span>
                          ) : (
                            <span className="text-emerald-400">
                              تأیید شده
                            </span>
                          )}
                        </td>

                        <td className="px-2.5 py-3">
                          {admin.is_active ? (
                            <span className="inline-flex items-center gap-1.5 text-emerald-400">
                              <Check size={16} />
                              فعال
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-silver-500">
                              <ShieldOff size={16} />
                              غیرفعال
                            </span>
                          )}
                        </td>

                        <td className="px-2.5 py-3 text-silver-400">
                          {admin.last_login_at
                            ? new Date(
                                admin.last_login_at
                              ).toLocaleString(
                                'fa-IR'
                              )
                            : 'هنوز وارد نشده'}
                        </td>

                        <td className="relative px-2.5 py-3">
                          {isAdministrator ? (
                            <div className="relative flex justify-start">
                              <button
                                type="button"
                                onClick={() =>
                                  setOpenActionsId(
                                    openActionsId ===
                                      admin.id
                                      ? null
                                      : admin.id
                                  )
                                }
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-silver-700 text-silver-300 transition hover:bg-white/5 hover:text-white"
                                title="عملیات"
                              >
                                <MoreHorizontal
                                  size={18}
                                />
                              </button>

                              {openActionsId ===
                                admin.id && (
                                <div className="absolute left-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl border border-silver-800 bg-[#111111] shadow-2xl">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      openEdit(
                                        admin
                                      )
                                    }
                                    className="flex w-full items-center gap-3 px-4 py-3 text-right text-sm text-silver-200 transition hover:bg-white/5"
                                  >
                                    <UserRound
                                      size={16}
                                    />
                                    ویرایش مدیر
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      openResetPassword(
                                        admin
                                      )
                                    }
                                    className="flex w-full items-center gap-3 px-4 py-3 text-right text-sm text-silver-200 transition hover:bg-white/5"
                                  >
                                    <KeyRound
                                      size={16}
                                    />
                                    بازنشانی رمز عبور
                                  </button>

                                  {admin.role !==
                                    'administrator' && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void handleToggleActive(
                                          admin
                                        )
                                      }
                                      className="flex w-full items-center gap-3 px-4 py-3 text-right text-sm text-silver-200 transition hover:bg-white/5"
                                    >
                                      {admin.is_active ? (
                                        <ShieldOff
                                          size={16}
                                        />
                                      ) : (
                                        <ShieldCheck
                                          size={16}
                                        />
                                      )}
                                      {admin.is_active
                                        ? 'غیرفعال کردن'
                                        : 'فعال کردن'}
                                    </button>
                                  )}

                                  {admin.role !==
                                    'administrator' && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setOpenActionsId(
                                          null
                                        );
                                        setDeleteAdmin(
                                          admin
                                        );
                                        setError('');
                                        setSuccess('');
                                      }}
                                      className="flex w-full items-center gap-3 px-4 py-3 text-right text-sm text-red-300 transition hover:bg-red-500/10"
                                    >
                                      <Trash2
                                        size={16}
                                      />
                                      حذف مدیر
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="text-silver-700">
                              —
                            </span>
                          )}
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
              </div>
            </div>
          </div>
        )}

        {!isAdministrator && !loading && (
          <div className="mt-4 rounded-xl border border-silver-800 bg-silver-950/30 px-4 py-3 text-sm text-silver-500">
            مشاهده فهرست مدیران برای شما فعال است؛ عملیات مدیریتی فقط در اختیار Administrator است.
          </div>
        )}
      </div>

      {/* ====================================================== */}
      {/* CREATE ADMIN MODAL                                      */}
      {/* ====================================================== */}

      {showCreateForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-3 py-4 sm:px-4 sm:py-6 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-silver-800 bg-[#111111] p-6 shadow-2xl">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold">
                  افزودن مدیر جدید
                </h2>

                <p className="mt-2 text-sm leading-6 text-silver-400">
                  مدیر جدید در اولین ورود باید رمز خود را تغییر دهد و
                  Authenticator را راه‌اندازی کند؛ در صورت فعال‌سازی SMS OTP
                  نیز شماره موبایل او استفاده خواهد شد.
                </p>
              </div>

              <button
                type="button"
                onClick={closeCreateForm}
                disabled={creating}
                className="rounded-lg p-2 text-silver-400 transition hover:bg-black hover:text-silver-100 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreate}>
              <div className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="admin-username"
                      className="mb-2 block text-sm text-silver-300"
                    >
                      کد ملی
                    </label>

                    <input
                      id="admin-username"
                      type="text"
                      inputMode="numeric"
                      maxLength={10}
                      value={username}
                      onChange={(event) =>
                        setUsername(
                          event.target.value
                            .replace(
                              /\D/g,
                              ''
                            )
                            .slice(0, 10)
                        )
                      }
                      disabled={creating}
                      required
                      className={inputClass}
                      dir="ltr"
                      placeholder="۱۰ رقم"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="admin-email"
                      className="mb-2 block text-sm text-silver-300"
                    >
                      ایمیل
                    </label>

                    <input
                      id="admin-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(event) =>
                        setEmail(
                          event.target.value
                        )
                      }
                      disabled={creating}
                      required
                      className={inputClass}
                      dir="ltr"
                      placeholder="admin@example.com"
                    />
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-[1fr_auto]">
                  <div>
                    <label
                      htmlFor="admin-mobile"
                      className="mb-2 block text-sm text-silver-300"
                    >
                      شماره موبایل
                    </label>

                    <input
                      id="admin-mobile"
                      type="tel"
                      inputMode="tel"
                      value={createMobile}
                      onChange={(event) =>
                        setCreateMobile(
                          event.target.value
                        )
                      }
                      disabled={creating}
                      className={inputClass}
                      dir="ltr"
                      placeholder="0912..."
                    />
                  </div>

                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-silver-800 px-4 py-3 sm:self-end">
                    <input
                      type="checkbox"
                      checked={createSmsEnabled}
                      onChange={(event) =>
                        setCreateSmsEnabled(
                          event.target.checked
                        )
                      }
                      disabled={creating}
                      className="h-4 w-4 accent-white"
                    />
                    <span className="text-sm text-silver-200">
                      SMS OTP
                    </span>
                  </label>
                </div>

                <div>
                  <label
                    htmlFor="admin-temporary-password"
                    className="mb-2 block text-sm text-silver-300"
                  >
                    رمز موقت
                  </label>

                  <div className="flex gap-2">
                    <input
                      id="admin-temporary-password"
                      type="password"
                      autoComplete="new-password"
                      value={temporaryPassword}
                      onChange={(event) =>
                        setTemporaryPassword(
                          event.target.value
                        )
                      }
                      disabled={creating}
                      required
                      className={`${inputClass} flex-1`}
                      dir="ltr"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setTemporaryPassword(
                          generatePassword()
                        )
                      }
                      disabled={creating}
                      className="shrink-0 rounded-xl border border-silver-700 px-4 text-sm text-silver-200 transition hover:bg-white/5"
                    >
                      تولید رمز
                    </button>
                  </div>

                  <p className="mt-2 text-xs leading-5 text-silver-500">
                    حداقل ۸ کاراکتر، شامل حروف بزرگ و کوچک، عدد و
                    کاراکتر ویژه.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="admin-security-question"
                    className="mb-2 block text-sm text-silver-300"
                  >
                    سؤال امنیتی
                  </label>

                  <select
                    id="admin-security-question"
                    value={questionKey}
                    onChange={(event) =>
                      handleQuestionChange(
                        event.target.value as
                          (typeof questionOptions)[number]['value']
                      )
                    }
                    disabled={creating}
                    className={inputClass}
                  >
                    {questionOptions.map(
                      (question) => (
                        <option
                          key={
                            question.value
                          }
                          value={
                            question.value
                          }
                          className="bg-black"
                        >
                          {question.label}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="admin-security-answer"
                    className="mb-2 block text-sm text-silver-300"
                  >
                    {selectedQuestion?.label.replace(
                      '؟',
                      ''
                    )}
                  </label>

                  {questionKey ===
                  'mom_date_of_birth' ? (
                    <div dir="rtl">
                      <DatePicker
                        calendar={
                          persian
                        }
                        locale={
                          persian_fa
                        }
                        value={
                          selectedMomDate
                        }
                        onChange={(
                          date
                        ) => {
                          setSelectedMomDate(
                            date
                          );

                          setSecurityAnswer(
                            date
                              ? date.format(
                                  'YYYY/MM/DD'
                                )
                              : ''
                          );
                        }}
                        calendarPosition="bottom-right"
                        format="YYYY/MM/DD"
                        placeholder="سال/ماه/روز"
                        disabled={
                          creating
                        }
                        inputClass={
                          inputClass
                        }
                        containerClassName="w-full"
                        editable={false}
                        hideOnScroll
                      />

                      <p className="mt-2 text-xs text-silver-500">
                        تاریخ تولد را از تقویم شمسی انتخاب کنید.
                      </p>
                    </div>
                  ) : (
                    <>
                      <input
                        id="admin-security-answer"
                        type="text"
                        autoComplete="off"
                        value={
                          securityAnswer
                        }
                        onChange={(
                          event
                        ) =>
                          handleSecurityAnswerChange(
                            event.target.value
                          )
                        }
                        disabled={
                          creating
                        }
                        required
                        minLength={3}
                        pattern="[\p{L}]{3,}"
                        className={
                          inputClass
                        }
                      />

                      <p className="mt-2 text-xs text-silver-500">
                        فقط حروف فارسی یا انگلیسی، حداقل ۳ حرف.
                      </p>
                    </>
                  )}
                </div>

                {success && (
                  <div className="rounded-xl border border-emerald-900/70 bg-emerald-950/20 px-4 py-3 text-sm leading-6 text-emerald-300">
                    {success}
                  </div>
                )}

                {error && (
                  <div className="rounded-xl border border-red-900/70 bg-red-950/30 px-4 py-3 text-sm leading-6 text-red-300">
                    {error}
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={creating}
                    className="flex-1 rounded-xl bg-silver-100 px-4 py-3 font-semibold text-black transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {creating
                      ? 'در حال ایجاد...'
                      : 'ایجاد مدیر'}
                  </button>

                  <button
                    type="button"
                    onClick={closeCreateForm}
                    disabled={creating}
                    className="rounded-xl border border-silver-700 px-5 py-3 text-silver-200 transition hover:bg-black disabled:opacity-50"
                  >
                    انصراف
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ====================================================== */}
      {/* EDIT MODAL                                              */}
      {/* ====================================================== */}

      {editingAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-3 py-4 sm:px-4 sm:py-6 backdrop-blur-sm">
          <div className="w-full max-w-lg max-h-[calc(100vh-2rem)] overflow-y-auto rounded-2xl border border-silver-800 bg-[#111111] p-4 sm:p-5 shadow-2xl">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold">
                  ویرایش مدیر
                </h2>
                <p className="mt-2 text-sm text-silver-500" dir="ltr">
                  {editingAdmin.username}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={savingEdit}
                className="rounded-lg p-2 text-silver-400 transition hover:bg-black hover:text-silver-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit}>
              <div className="space-y-3.5">
                <div>
                  <label
                    htmlFor="edit-mobile"
                    className="mb-2 block text-sm text-silver-300"
                  >
                    شماره موبایل
                  </label>

                  <input
                    id="edit-mobile"
                    type="tel"
                    inputMode="tel"
                    value={editMobile}
                    onChange={(event) =>
                      setEditMobile(
                        event.target.value
                      )
                    }
                    disabled={savingEdit}
                    className={inputClass}
                    dir="ltr"
                    placeholder="0912..."
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-silver-300">
                    سطح دسترسی
                  </label>

                  {editingAdmin.role ===
                  'administrator' ? (
                    <div className="rounded-xl border border-silver-800 bg-black px-4 py-3 text-sm text-silver-300">
                      Administrator — این حساب محافظت‌شده است.
                    </div>
                  ) : (
                    <select
                      value={editRole}
                      onChange={(event) =>
                        setEditRole(
                          event.target.value as
                            | 'admin'
                            | 'administrator'
                        )
                      }
                      disabled={
                        savingEdit
                      }
                      className={
                        inputClass
                      }
                    >
                      <option
                        value="admin"
                        className="bg-black"
                      >
                        مدیر
                      </option>
                      <option
                        value="administrator"
                        className="bg-black"
                      >
                        Administrator
                      </option>
                    </select>
                  )}
                </div>

                <div className="space-y-3">
                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-silver-800 bg-black/40 px-4 py-4">
                    <div className="flex items-center gap-3">
                      <Smartphone
                        size={18}
                        className="text-silver-300"
                      />
                      <div>
                        <div className="text-sm text-silver-100">
                          SMS OTP
                        </div>
                        <div className="text-xs text-silver-500">
                          ارسال کد ورود با پیامک
                        </div>
                      </div>
                    </div>

                    <input
                      type="checkbox"
                      checked={
                        editSmsEnabled
                      }
                      onChange={(
                        event
                      ) =>
                        setEditSmsEnabled(
                          event.target.checked
                        )
                      }
                      disabled={
                        savingEdit
                      }
                      className="h-4 w-4 accent-white"
                    />
                  </label>

                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-silver-800 bg-black/40 px-4 py-4">
                    <div className="flex items-center gap-3">
                      <Shield
                        size={18}
                        className="text-silver-300"
                      />
                      <div>
                        <div className="text-sm text-silver-100">
                          Authenticator
                        </div>
                        <div className="text-xs text-silver-500">
                          کد TOTP از برنامه Authenticator
                        </div>
                      </div>
                    </div>

                    <input
                      type="checkbox"
                      checked={
                        editTotpEnabled
                      }
                      onChange={(
                        event
                      ) =>
                        setEditTotpEnabled(
                          event.target.checked
                        )
                      }
                      disabled={
                        savingEdit ||
                        (
                          !editingAdmin.two_factor_enabled &&
                          editTotpEnabled &&
                          !editingAdmin.role
                        )
                      }
                      className="h-4 w-4 accent-white"
                    />
                  </label>

                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-silver-800 bg-black/40 px-4 py-4">
                    <div className="flex items-center gap-3">
                      <ShieldCheck
                        size={18}
                        className="text-silver-300"
                      />
                      <div>
                        <div className="text-sm text-silver-100">
                          وضعیت حساب
                        </div>
                        <div className="text-xs text-silver-500">
                          حساب فعال باشد
                        </div>
                      </div>
                    </div>

                    <input
                      type="checkbox"
                      checked={
                        editIsActive
                      }
                      onChange={(
                        event
                      ) =>
                        setEditIsActive(
                          event.target.checked
                        )
                      }
                      disabled={
                        savingEdit ||
                        editingAdmin.role ===
                          'administrator'
                      }
                      className="h-4 w-4 accent-white"
                    />
                  </label>
                </div>

                <div className="rounded-xl border border-silver-800 bg-black/40 px-4 py-3 text-xs leading-6 text-silver-500">
                  برای فعال‌سازی Authenticator باید برای این حساب قبلاً
                  TOTP راه‌اندازی شده باشد. ساخت اولیه Authenticator در
                  فرایند راه‌اندازی MFA انجام می‌شود.
                </div>

                {error && (
                  <div className="rounded-xl border border-red-900/70 bg-red-950/30 px-4 py-3 text-sm leading-6 text-red-300">
                    {error}
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="flex-1 rounded-xl bg-silver-100 px-4 py-3 font-semibold text-black transition hover:bg-white disabled:opacity-50"
                  >
                    {savingEdit
                      ? 'در حال ذخیره...'
                      : 'ذخیره تغییرات'}
                  </button>

                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={savingEdit}
                    className="rounded-xl border border-silver-700 px-5 py-3 text-silver-200 transition hover:bg-black"
                  >
                    انصراف
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ====================================================== */}
      {/* RESET PASSWORD MODAL                                    */}
      {/* ====================================================== */}

      {resetAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-3 py-4 sm:px-4 sm:py-6 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-silver-800 bg-[#111111] p-6 shadow-2xl">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold">
                  بازنشانی رمز عبور
                </h2>

                <p className="mt-2 text-sm text-silver-500">
                  مدیر: {resetAdmin.username}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={
                  resettingPassword
                }
                className="rounded-lg p-2 text-silver-400 transition hover:bg-black hover:text-silver-100"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={
                handleResetPassword
              }
            >
              <div className="space-y-3.5">
                <div>
                  <label
                    htmlFor="reset-admin-password"
                    className="mb-2 block text-sm text-silver-300"
                  >
                    رمز جدید / موقت
                  </label>

                  <div className="flex gap-2">
                    <input
                      id="reset-admin-password"
                      type="password"
                      autoComplete="new-password"
                      value={
                        resetPassword
                      }
                      onChange={(
                        event
                      ) =>
                        setResetPassword(
                          event.target.value
                        )
                      }
                      disabled={
                        resettingPassword
                      }
                      required
                      className={`${inputClass} flex-1`}
                      dir="ltr"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setResetPassword(
                          generatePassword()
                        )
                      }
                      disabled={
                        resettingPassword
                      }
                      className="shrink-0 rounded-xl border border-silver-700 px-4 text-sm text-silver-200 transition hover:bg-white/5"
                    >
                      تولید رمز
                    </button>
                  </div>

                  <p className="mt-2 text-xs leading-5 text-silver-500">
                    حداقل ۸ کاراکتر، شامل حروف بزرگ، حروف کوچک، عدد و
                    کاراکتر ویژه.
                  </p>
                </div>

                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-silver-800 bg-black/40 px-4 py-4">
                  <input
                    type="checkbox"
                    checked={
                      resetMustChange
                    }
                    onChange={(
                      event
                    ) =>
                      setResetMustChange(
                        event.target.checked
                      )
                    }
                    disabled={
                      resettingPassword
                    }
                    className="h-4 w-4 accent-white"
                  />
                  <div>
                    <div className="text-sm text-silver-100">
                      اجبار به تغییر رمز در اولین ورود
                    </div>
                    <div className="mt-1 text-xs text-silver-500">
                      نشست‌های فعلی مدیر نیز با بازنشانی رمز پایان می‌یابند.
                    </div>
                  </div>
                </label>

                {error && (
                  <div className="rounded-xl border border-red-900/70 bg-red-950/30 px-4 py-3 text-sm leading-6 text-red-300">
                    {error}
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={
                      resettingPassword
                    }
                    className="flex-1 rounded-xl bg-silver-100 px-4 py-3 font-semibold text-black transition hover:bg-white disabled:opacity-50"
                  >
                    {resettingPassword
                      ? 'در حال بازنشانی...'
                      : 'بازنشانی رمز'}
                  </button>

                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={
                      resettingPassword
                    }
                    className="rounded-xl border border-silver-700 px-5 py-3 text-silver-200 transition hover:bg-black"
                  >
                    انصراف
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ====================================================== */}
      {/* DELETE MODAL                                            */}
      {/* ====================================================== */}

      {deleteAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-3 py-4 sm:px-4 sm:py-6 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-red-900/60 bg-[#111111] p-6 shadow-2xl">
            <div className="mb-6 flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-red-900/60 bg-red-950/30">
                <Trash2
                  size={20}
                  className="text-red-300"
                />
              </div>

              <div>
                <h2 className="text-xl font-bold">
                  حذف مدیر
                </h2>

                <p className="mt-2 text-sm leading-6 text-silver-400">
                  آیا از حذف مدیر{' '}
                  <span
                    className="font-medium text-silver-100"
                    dir="ltr"
                  >
                    {deleteAdmin.username}
                  </span>{' '}
                  مطمئن هستید؟
                </p>

                <p className="mt-2 text-xs leading-5 text-red-300">
                  این عملیات قابل بازگشت نیست.
                </p>
              </div>
            </div>

            {error && (
              <div className="mb-5 rounded-xl border border-red-900/70 bg-red-950/30 px-4 py-3 text-sm leading-6 text-red-300">
                {error}
              </div>
            )}

            <form
              onSubmit={handleDelete}
            >
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={deleting}
                  className="flex-1 rounded-xl bg-red-500/90 px-4 py-3 font-semibold text-white transition hover:bg-red-500 disabled:opacity-50"
                >
                  {deleting
                    ? 'در حال حذف...'
                    : 'حذف مدیر'}
                </button>

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={deleting}
                  className="rounded-xl border border-silver-700 px-5 py-3 text-silver-200 transition hover:bg-black"
                >
                  انصراف
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
