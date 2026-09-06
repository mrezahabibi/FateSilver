export interface ContactFormValues {
fullName: string;
phone: string;
email?: string;
subject?: string;
message: string;
productId?: string;
}

export interface ContactSubmitItem {
id: string;
name: string;
mobile: string;
email: string | null;
subject: string | null;
message: string;
product_id: string | null;
status: string;
created_at: string;
}

export interface ContactSubmitResponse {
message: string;
item?: ContactSubmitItem;
}

export interface ValidationErrorDetail {
type?: string;
value?: unknown;
msg?: string;
path?: string;
location?: string;
}
