// Type definitions for the dashboard

export interface Organization {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface Application {
  id: string;
  name: string;
  description?: string;
  client_id: string;
  clientSecret?: string;
  redirect_uris?: string[];
  allowed_origins?: string[];
  config?: string;
  organizationId?: string;
  created_at?: string;
  updated_at?: string;
  application_type: "web" | "native" | "spa" | "machine";
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  roles: string[];
  isVerified: boolean;
  createdAt: string;
}

export interface AuthConfig {
  clientId: string;
  authorizationEndpoint: string;
  tokenEndpoint: string;
  redirectUri: string;
}

export interface LoginMethod {
  type: "form" | "google";
  enabled: boolean;
}
