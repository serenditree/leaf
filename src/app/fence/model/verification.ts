import {VerificationPurpose} from './verification-purpose.enum';

/**
 * ID provider of a country, as listed by the backend.
 */
export interface VerificationProvider {
    country: string;
    authorizationEndpoint: string;
    clientId: string;
    scope: string;
}

/**
 * Result of the authorization code flow, redeemed by the backend.
 */
export interface Verification {
    country: string;
    code: string;
    codeVerifier: string;
    redirectUri: string;
    nonce: string;
}

/**
 * Verification in progress. Kept in the session storage of the tab that started it.
 */
export interface PendingVerification {
    purpose: VerificationPurpose;
    includeContributions: boolean;
    country: string;
    state: string;
    nonce: string;
    codeVerifier: string;
    redirectUri: string;
}

/**
 * Verification the ID provider completed, ready to be sent to the backend for its purpose.
 */
export interface CompletedVerification {
    purpose: VerificationPurpose;
    includeContributions: boolean;
    verification: Verification;
}
