export type AdminProfile = {
  id: string;
  email: string;
  displayName: string;
  role: "ADMIN";
};

export type CsrfResponse = { token: string; headerName: string; parameterName: string };
