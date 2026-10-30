export type AdminProfile = {
  id: string;
  email: string;
  displayName: string;
  role: "ADMIN" | "USER";
  roles?: ("ADMIN" | "USER")[];
  avatarUrl?: string | null;
  preferredLanguage?: "en" | "vi" | "es" | null;
  timezone?: string | null;
};

export type CsrfResponse = { token: string; headerName: string; parameterName: string };
