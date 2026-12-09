import type { APIRoute } from 'astro';
import bcrypt from 'bcryptjs';
import { User } from '@backend/user';

export const GET: APIRoute = async ({ url }) => {
    const email = url.searchParams.get('email');

    if (email === null) {
        return Response.json(null, { status: 400 });
    }

    const user = await User.fetchByEmail(email);

    if (!user || user.passwordHash === null) {
        const salt = await bcrypt.genSalt(10);
        return Response.json(salt, { status: 200 });
    }

    const salt = bcrypt.getSalt(user.passwordHash);
    return Response.json(salt, { status: 200 });
};
