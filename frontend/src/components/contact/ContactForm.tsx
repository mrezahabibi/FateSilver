
import { FormEvent, useEffect, useState } from "react";
import {
  sendConsultationOtp,
  verifyConsultation,
} from "../../api/contact";
import { ApiError } from "../../api/client";
import { ContactFormValues } from "../../types/contact";
import { Product } from "../../types/product";

const EMPTY_VALUES: ContactFormValues = {
  fullName: "",
  phone: "",
  email: "",
  subject: "",
  message: "",
};

interface ContactFormProps {
  presetProduct?: Product | null;
  onSuccess?: () => void;
}

export function ContactForm({
  presetProduct,
  onSuccess,
}: ContactFormProps) {
  const createInitialValues = (): ContactFormValues => ({
    ...EMPTY_VALUES,
    subject: presetProduct
      ? `استعلام درباره ${presetProduct.name}`
      : "",
    productId: presetProduct?.id,
  });

  const [values, setValues] = useState<ContactFormValues>(
    createInitialValues()
  );

  const [fieldErrors, setFieldErrors] = useState<
    Record<string, string>
  >({});

  const [submitting, setSubmitting] = useState(false);

  const [otpStep, setOtpStep] = useState(false);

  const [otpCode, setOtpCode] = useState("");

  const [otpSubmitting, setOtpSubmitting] = useState(false);

  const [successMessage, setSuccessMessage] = useState<
    string | null
  >(null);

  const [generalError, setGeneralError] = useState<
    string | null
  >(null);

  useEffect(() => {
    setValues(createInitialValues());
    setFieldErrors({});
    setGeneralError(null);
    setSuccessMessage(null);
    setOtpStep(false);
    setOtpCode("");
  }, [presetProduct]);

  function updateField<K extends keyof ContactFormValues>(
    key: K,
    value: ContactFormValues[K]
  ) {
    setValues((previous) => ({
      ...previous,
      [key]: value,
    }));

    setFieldErrors((previous) => {
      const next = { ...previous };
      delete next[key];
      return next;
    });

    setGeneralError(null);
  }

  function getValidationErrors(
    details: ApiError["details"]
  ): Record<string, string> {
    if (!details) {
      return {};
    }

    const result: Record<string, string> = {};

    for (const error of details) {
      if (error.path && error.msg) {
        result[error.path] = error.msg;
      }
    }

    return result;
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (submitting) {
      return;
    }

    setSubmitting(true);
    setGeneralError(null);
    setFieldErrors({});
    setSuccessMessage(null);

    try {
      await sendConsultationOtp(values);

      setOtpStep(true);
      setOtpCode("");
      setGeneralError(null);
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        const validationErrors = getValidationErrors(
          error.details
        );

        setFieldErrors(validationErrors);

        setGeneralError(
          error.message ||
            "اطلاعات ارسالی نامعتبر است."
        );
      } else {
        setGeneralError(
          "ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید."
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifyOtp(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (otpSubmitting) {
      return;
    }

    setOtpSubmitting(true);
    setGeneralError(null);
    setFieldErrors({});

    try {
      const response = await verifyConsultation(
        values,
        otpCode
      );

      setSuccessMessage(
        response.message ||
          "درخواست شما با موفقیت ثبت شد."
      );

      setOtpStep(false);
      setOtpCode("");
      setValues(createInitialValues());

      onSuccess?.();
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        const validationErrors = getValidationErrors(
          error.details
        );

        setFieldErrors(validationErrors);

        setGeneralError(
          error.message ||
            "کد تأیید نامعتبر است."
        );
      } else {
        setGeneralError(
          "ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید."
        );
      }
    } finally {
      setOtpSubmitting(false);
    }
  }

  async function handleResendOtp() {
    if (submitting || otpSubmitting) {
      return;
    }

    setSubmitting(true);
    setGeneralError(null);
    setFieldErrors({});
    setOtpCode("");

    try {
      await sendConsultationOtp(values);

      setGeneralError(null);
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        const validationErrors = getValidationErrors(
          error.details
        );

        setFieldErrors(validationErrors);

        setGeneralError(
          error.message ||
            "ارسال مجدد کد انجام نشد."
        );
      } else {
        setGeneralError(
          "ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید."
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  function handleBackToForm() {
    setOtpStep(false);
    setOtpCode("");
    setGeneralError(null);
    setFieldErrors({});
  }

  if (successMessage) {
    return (
      <div
        dir="rtl"
        className="flex flex-col items-center gap-4 rounded-2xl border border-white/10 bg-ink-900/60 p-10 text-center"
      >
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-silver-sheen text-2xl text-ink-950">
          ✓
        </span>

        <h3 className="text-lg font-semibold text-silver-100">
          درخواست شما ثبت شد
        </h3>

        <p className="max-w-sm text-sm leading-7 text-silver-500">
          {successMessage}
        </p>

        <button
          type="button"
          onClick={() => {
            setSuccessMessage(null);
            setValues(createInitialValues());
            setOtpStep(false);
            setOtpCode("");
            setGeneralError(null);
            setFieldErrors({});
          }}
          className="mt-2 text-xs text-silver-400 transition hover:text-silver-100"
        >
          ارسال درخواست جدید
        </button>
      </div>
    );
  }

  if (otpStep) {
    return (
      <form
        onSubmit={handleVerifyOtp}
        noValidate
        dir="rtl"
        className="space-y-5"
      >
        <div className="rounded-xl border border-white/10 bg-ink-950/40 px-5 py-5 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-silver-300/20 bg-silver-300/5 text-xl text-silver-200">
            #
          </div>

          <h3 className="text-base font-semibold text-silver-100">
            تأیید شماره موبایل
          </h3>

          <p className="mt-2 text-xs leading-6 text-silver-500">
            کد تأیید ۶ رقمی به شماره زیر ارسال شد:
          </p>

          <p
            dir="ltr"
            className="mt-2 text-sm font-semibold tracking-wider text-silver-200"
          >
            {values.phone}
          </p>
        </div>

        <div>
          <label
            htmlFor="contact-otp"
            className="mb-2 block text-xs text-silver-400"
          >
            کد تأیید
          </label>

          <input
            id="contact-otp"
            type="text"
            dir="ltr"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={otpCode}
            onChange={(event) => {
              const value = event.target.value
                .replace(/\D/g, "")
                .slice(0, 6);

              setOtpCode(value);
              setGeneralError(null);

              setFieldErrors((previous) => {
                const next = { ...previous };
                delete next.code;
                return next;
              });
            }}
            className="w-full rounded-xl border border-white/10 bg-ink-950/50 px-4 py-4 text-center text-lg tracking-[0.5em] text-silver-100 outline-none transition focus:border-silver-300/60"
            placeholder="------"
          />

          {fieldErrors.code && (
            <p className="mt-1.5 text-xs text-red-400">
              {fieldErrors.code}
            </p>
          )}
        </div>

        {generalError && (
          <div className="rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-xs leading-6 text-red-400">
            {generalError}
          </div>
        )}

        <button
          type="submit"
          disabled={
            otpSubmitting ||
            otpCode.length !== 6
          }
          className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60"
        >
          {otpSubmitting
            ? "در حال بررسی..."
            : "تأیید و ثبت درخواست"}
        </button>

        <div className="flex items-center justify-between gap-4 pt-1">
          <button
            type="button"
            onClick={handleBackToForm}
            disabled={otpSubmitting || submitting}
            className="text-xs text-silver-400 transition hover:text-silver-100 disabled:opacity-50"
          >
            ویرایش اطلاعات
          </button>

          <button
            type="button"
            onClick={handleResendOtp}
            disabled={otpSubmitting || submitting}
            className="text-xs text-silver-400 transition hover:text-silver-100 disabled:opacity-50"
          >
            {submitting
              ? "در حال ارسال..."
              : "ارسال مجدد کد"}
          </button>
        </div>
      </form>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      dir="rtl"
      className="space-y-5"
    >
      {presetProduct && (
        <div className="rounded-xl border border-white/10 bg-ink-950/40 px-4 py-3 text-xs text-silver-400">
          این درخواست درباره محصول{" "}
          <span className="font-semibold text-silver-100">
            {presetProduct.name}
          </span>{" "}
          ارسال می‌شود.
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-fullName"
            className="mb-2 block text-xs text-silver-400"
          >
            نام و نام خانوادگی
          </label>

          <input
            id="contact-fullName"
            type="text"
            value={values.fullName}
            onChange={(event) =>
              updateField(
                "fullName",
                event.target.value
              )
            }
            className="w-full rounded-xl border border-white/10 bg-ink-950/50 px-4 py-3 text-sm text-silver-100 outline-none transition focus:border-silver-300/60"
            placeholder="مثلاً علی محمدی"
            autoComplete="name"
          />

          {fieldErrors.name && (
            <p className="mt-1.5 text-xs text-red-400">
              {fieldErrors.name}
            </p>
          )}

          {fieldErrors.fullName && (
            <p className="mt-1.5 text-xs text-red-400">
              {fieldErrors.fullName}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-phone"
            className="mb-2 block text-xs text-silver-400"
          >
            شماره موبایل
          </label>

          <input
            id="contact-phone"
            type="tel"
            dir="ltr"
            value={values.phone}
            onChange={(event) =>
              updateField(
                "phone",
                event.target.value
              )
            }
            className="w-full rounded-xl border border-white/10 bg-ink-950/50 px-4 py-3 text-right text-sm text-silver-100 outline-none transition focus:border-silver-300/60"
            placeholder="09123456789"
            autoComplete="tel"
            inputMode="numeric"
          />

          {fieldErrors.mobile && (
            <p className="mt-1.5 text-xs text-red-400">
              {fieldErrors.mobile}
            </p>
          )}

          {fieldErrors.phone && (
            <p className="mt-1.5 text-xs text-red-400">
              {fieldErrors.phone}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-email"
          className="mb-2 block text-xs text-silver-400"
        >
          ایمیل{" "}
          <span className="text-silver-600">
            (اختیاری)
          </span>
        </label>

        <input
          id="contact-email"
          type="email"
          dir="ltr"
          value={values.email ?? ""}
          onChange={(event) =>
            updateField(
              "email",
              event.target.value
            )
          }
          className="w-full rounded-xl border border-white/10 bg-ink-950/50 px-4 py-3 text-right text-sm text-silver-100 outline-none transition focus:border-silver-300/60"
          placeholder="example@email.com"
          autoComplete="email"
        />

        {fieldErrors.email && (
          <p className="mt-1.5 text-xs text-red-400">
            {fieldErrors.email}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="contact-subject"
          className="mb-2 block text-xs text-silver-400"
        >
          موضوع
        </label>

        <input
          id="contact-subject"
          type="text"
          value={values.subject}
          onChange={(event) =>
            updateField(
              "subject",
              event.target.value
            )
          }
          className="w-full rounded-xl border border-white/10 bg-ink-950/50 px-4 py-3 text-sm text-silver-100 outline-none transition focus:border-silver-300/60"
          placeholder="موضوع پیام شما"
        />

        {fieldErrors.subject && (
          <p className="mt-1.5 text-xs text-red-400">
            {fieldErrors.subject}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="mb-2 block text-xs text-silver-400"
        >
          پیام
        </label>

        <textarea
          id="contact-message"
          value={values.message}
          onChange={(event) =>
            updateField(
              "message",
              event.target.value
            )
          }
          rows={5}
          className="w-full resize-none rounded-xl border border-white/10 bg-ink-950/50 px-4 py-3 text-sm text-silver-100 outline-none transition focus:border-silver-300/60"
          placeholder="توضیحات درخواست خود را بنویسید..."
        />

        {fieldErrors.message && (
          <p className="mt-1.5 text-xs text-red-400">
            {fieldErrors.message}
          </p>
        )}
      </div>

      {generalError && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-xs leading-6 text-red-400">
          {generalError}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting
          ? "در حال ارسال کد..."
          : "ارسال درخواست"}
      </button>
    </form>
  );
}

