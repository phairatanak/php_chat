# ChatMe authentication

Next.js and Postman use the same Laravel accounts. Sign in with the email and
password used for Laravel registration. The Next.js form calls
`POST /api/v1/auth/login`, stores the returned Sanctum token, and uses it for
API requests and private Reverb channel authorization. The signup form uses
`POST /api/v1/auth/register`.

Set `NEXT_PUBLIC_API_BASE_URL` and the browser-safe Reverb settings from
`.env.example`. Keep the Reverb secret in Laravel's environment.

To test with two existing members, sign into Next.js as one member and use the
second member's Laravel bearer token in Postman. Send
`POST /api/v1/conversations/{id}/messages` with `{"body":"Hello"}` for the same
conversation ID. With Reverb and the queue worker running, the open conversation
should show the message once.
