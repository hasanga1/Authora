// ============================================================================
// OAUTH TYPES
// ============================================================================

export interface AuthorizeParams {
  client_id: string;
  redirect_uri: string;
  response_type: string;
  scope?: string;
  code_challenge?: string;
  code_challenge_method?: string;
  state?: string;
}

export interface LoginParams {
  email: string;
  password: string;
  client_id: string;
  redirect_uri: string;
  scope?: string;
  code_challenge?: string;
  code_challenge_method?: string;
  state?: string;
}

export interface SignupParams {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  client_id: string;
  redirect_uri: string;
  scope?: string;
  code_challenge?: string;
  code_challenge_method?: string;
  state?: string;
}

export interface TokenParams {
  grant_type: string;
  code?: string;
  redirect_uri?: string;
  client_id: string;
  client_secret?: string;
  code_verifier?: string;
  refresh_token?: string;
}

export interface AuthPageData {
  appName: string;
  clientId: string;
  redirectUri: string;
  scope: string;
  codeChallenge: string;
  codeChallengeMethod: string;
  state: string;
  showGoogle: boolean;
  showGithub: boolean;
}

export interface AuthorizationResult {
  valid: boolean;
  error?: string;
  app?: any;
  authPageData?: AuthPageData;
}

export interface AuthenticationResult {
  success: boolean;
  error?: string;
  redirectUrl?: string;
}

export interface TokenExchangeResult {
  success: boolean;
  error?: string;
  error_description?: string;
  tokens?: any;
}
