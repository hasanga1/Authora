// Type definitions for the dashboard

export interface Organization {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface IdentityProvider {
  id: string;
  code: string;
  name: string;
  category: string;
  icon_url: string | null;
  oauth_version: string;
  is_enabled: boolean;
  display_order: number;
}

export interface IdentityProviderType {
  id: string;
  code: string;
  name: string;
  category: string;
  icon_url: string | null;
  is_active: boolean;
  oauth_version: string;
  is_platform_managed: boolean;
}

export interface AvailableIdentityProvider {
  id: string;
  application_id: string;
  provider_type_id: string;
  is_enabled: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
  identity_provider_types: IdentityProviderType;
  applications: {
    id: string;
    name: string;
    client_id: string;
  };
}

export interface Application {
  id: string;
  name: string;
  description?: string;
  client_id: string;
  clientSecret?: string;
  redirect_uris?: string[];
  allowed_origins?: string[];
  grant_types?: string[];
  config?: string;
  organizationId?: string;
  created_at?: string;
  updated_at?: string;
  application_type: "web" | "native" | "spa" | "machine";
  identity_providers?: IdentityProvider[];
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
