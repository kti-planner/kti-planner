import crypto from 'node:crypto';
import type { APIRoute } from 'astro';
import bcrypt from 'bcryptjs';
import { User } from '@backend/user';
import type { ChallengeApiData } from '@components/users/types';

export const GET: APIRoute = async ({ url, session }) => {
    const email = url.searchParams.get('email');

    if (email === null) {
        return Response.json(null, { status: 400 });
    }

    const user = await User.fetchByEmail(email);
    const nonce = crypto.randomBytes(32).toString('base64url');

    session?.set('loginNonce', nonce);

    // eslint-disable-next-line @typescript-eslint/prefer-optional-chain
    if (user === null || user.passwordHash === null) {
        const salt = await bcrypt.genSalt(10);
        return Response.json({ salt, nonce } satisfies ChallengeApiData, { status: 200 });
    }

    const salt = bcrypt.getSalt(user.passwordHash);
    return Response.json({ salt, nonce } satisfies ChallengeApiData, { status: 200 });
};
