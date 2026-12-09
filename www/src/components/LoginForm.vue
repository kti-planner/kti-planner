<script setup lang="ts">
import { ref } from 'vue';
import bcrypt from 'bcryptjs';
import { sha256Hex } from 'src/utils';
import { langId } from '@components/frontend/lang';
import { apiGet, apiPost } from '@components/api';
import type { LoginApiData, SaltApiData } from '@components/users/types';

const { nextPage } = defineProps<{
    nextPage: string;
}>();

const email = ref<string>('');
const password = ref<string>('');

const loginFailed = ref<boolean>(false);

async function submit() {
    const emailValue = email.value.trim();
    const saltResponse = await apiGet<SaltApiData>('/api/salt/', new URLSearchParams({ email: emailValue }));

    if (saltResponse === undefined) {
        return;
    }

    const passwordHash = await bcrypt.hash(password.value, saltResponse.salt);
    const response = await sha256Hex(saltResponse.nonce + passwordHash);

    const loginSuccess = await apiPost<boolean>('/api/login/', {
        email: email.value.trim(),
        response,
    } satisfies LoginApiData);

    if (loginSuccess === undefined) {
        return;
    }

    loginFailed.value = !loginSuccess;
    password.value = '';

    if (loginSuccess) {
        window.location.href = nextPage;
    }
}

const translations = {
    'en': {
        'Password': 'Password',
        'Sign in': 'Sign in',
        'Login failed.': 'Login failed.',
    },
    'pl': {
        'Password': 'Hasło',
        'Sign in': 'Zaloguj się',
        'Login failed.': 'Logowanie nie powiodło się.',
    },
};

function translate(text: keyof (typeof translations)[LangId]): string {
    return translations[langId][text];
}

const emailId = crypto.randomUUID();
const passwordId = crypto.randomUUID();
</script>

<template>
    <form class="vstack gap-2 mx-auto" style="max-width: 500px" @submit.prevent="submit">
        <div>
            <label :for="emailId" class="form-label">Email</label>
            <input :id="emailId" v-model="email" type="email" class="form-control" placeholder="Email" required />
        </div>

        <div>
            <label :for="passwordId" class="form-label">{{ translate('Password') }}</label>
            <input
                :id="passwordId"
                v-model="password"
                type="password"
                class="form-control"
                :placeholder="translate('Password')"
                required
            />
        </div>

        <div class="text-center mt-2">
            <button type="submit" class="btn btn-success">{{ translate('Sign in') }}</button>
        </div>

        <div v-if="loginFailed" class="text-center text-danger">
            {{ translate('Login failed.') }}
        </div>
    </form>
    <br />
</template>
