import { apiClient } from "./client";
import {
  ContactFormValues,
  ContactSubmitResponse,
} from "../types/contact";

function toContactPayload(values: ContactFormValues) {
  return {
    name: values.fullName.trim(),
    mobile: values.phone.trim(),
    email: values.email?.trim() || "",
    subject: values.subject?.trim() || "",
    message: values.message.trim(),
    ...(values.productId
      ? { productId: values.productId }
      : {}),
  };
}

export function sendConsultationOtp(
  values: ContactFormValues
): Promise<{ success: boolean; message: string }> {
  return apiClient.post<{ success: boolean; message: string }>(
    "/contact/send-otp",
    toContactPayload(values)
  );
}

export function verifyConsultation(
  values: ContactFormValues,
  code: string
): Promise<ContactSubmitResponse> {
  return apiClient.post<ContactSubmitResponse>(
    "/contact/verify",
    {
      ...toContactPayload(values),
      code: code.trim(),
    }
  );
}
