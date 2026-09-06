import { apiClient } from "./client";
import {
ContactFormValues,
ContactSubmitResponse,
} from "../types/contact";

export function submitContactForm(
values: ContactFormValues
): Promise<ContactSubmitResponse> {
return apiClient.post<ContactSubmitResponse>("/contact", {
name: values.fullName.trim(),
mobile: values.phone.trim(),
email: values.email?.trim() || "",
subject: values.subject?.trim() || "",
message: values.message.trim(),
...(values.productId
? { productId: values.productId }
: {}),
});
}
