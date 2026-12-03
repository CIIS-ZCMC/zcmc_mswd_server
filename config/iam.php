<?php

return [

    /*
    |--------------------------------------------------------------------------
    | ZCMC IAM Service
    |--------------------------------------------------------------------------
    |
    | IAM is the authoritative identity provider for staff accounts. This
    | application is a relying party: it exchanges IAM authorization codes or
    | OAuth2 password-grant credentials for tokens and provisions a local user
    | row from the returned claims.
    |
    */

    'base_url' => rtrim((string) env('IAM_BASE_URL', 'https://iam.zcmc.online'), '/'),

    'client_id' => env('IAM_CLIENT_ID'),

    'client_secret' => env('IAM_CLIENT_SECRET'),

    'redirect_uri' => env('IAM_REDIRECT_URI'),

    /*
    |--------------------------------------------------------------------------
    | Requested Scopes
    |--------------------------------------------------------------------------
    */

    'scopes' => env('IAM_SCOPES', 'openid profile email'),

    /*
    |--------------------------------------------------------------------------
    | Endpoints
    |--------------------------------------------------------------------------
    |
    | Paths are relative to `base_url`.
    |
    */

    'endpoints' => [
        'authorize' => '/oauth/authorize',
        'token' => '/oauth/token',
        'userinfo' => '/api/v1/userinfo',
        'logout' => '/oauth/logout',
    ],

    /*
    |--------------------------------------------------------------------------
    | Session & Logout Behavior
    |--------------------------------------------------------------------------
    */

    'max_age' => env('IAM_MAX_AGE') === null || env('IAM_MAX_AGE') === ''
        ? null
        : (int) env('IAM_MAX_AGE'),

    'end_iam_session_on_logout' => (bool) env('IAM_END_IAM_SESSION_ON_LOGOUT', true),

    /*
    |--------------------------------------------------------------------------
    | Password Login, Checked by IAM
    |--------------------------------------------------------------------------
    |
    | Allows the email/employee ID + password form on /login to authenticate
    | directly against IAM's OAuth2 password grant.
    |
    */

    'password_login_enabled' => (bool) env('IAM_PASSWORD_LOGIN_ENABLED', true),

    /*
    |--------------------------------------------------------------------------
    | Role & Permission Mapping
    |--------------------------------------------------------------------------
    */

    'role_map' => [],

    'permission_prefix' => env('IAM_PERMISSION_PREFIX', 'uis:,mswd:'),

    'permission_map' => [],

];
