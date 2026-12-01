// Load as a classic deferred script so import failures can be shown in the form.
(async () => {
    const form = document.querySelector('#signup-form, #signin-form');
    const status = document.getElementById('auth-status');
    const button = form.querySelector('button[type="submit"]');
    form.addEventListener('submit', event => event.preventDefault());
    try {
        const { supabase } = await import('./supabaseClient.js');
        const { ensureProfile } = await import('./profile.js');
        const signingUp = form.id === 'signup-form';
        if (signingUp) {
            const { data, error } = await supabase.from('insurance_plan')
                .select('insurance_plan_id,insurance_company,plan_name').order('insurance_company');
            if (error) {
                status.textContent = 'Insurance options could not load. You can skip insurance.';
            } else {
                for (const plan of data) {
                    const option = document.createElement('option');
                    option.value = plan.insurance_plan_id;
                    option.textContent = plan.insurance_company + ' — ' + plan.plan_name;
                    document.getElementById('insurance-dropdown').append(option);
                }
                status.textContent = '';
            }
        } else {
            status.textContent = '';
        }
        button.disabled = false;
        form.addEventListener('submit', async () => {
            if (button.disabled) return;
            const fields = new FormData(form);
            const password = fields.get(signingUp ? 'password' : 's_password');
            if (signingUp && password !== fields.get('confirm_pw')) {
                status.textContent = 'Passwords must match.';
                return;
            }
            const username = String(fields.get('username') ?? '').trim();
            if (signingUp && !username) {
                status.textContent = 'Enter a username.';
                return;
            }
            button.disabled = true;
            status.textContent = signingUp ? 'Creating account…' : 'Signing in…';
            try {
                const credentials = { email: String(fields.get('email')).trim(), password };
                const result = signingUp
                    ? await supabase.auth.signUp({
                        ...credentials,
                        options: {
                            emailRedirectTo: new URL('signin.html', window.location.href).href,
                            data: {
                                user_name: username,
                                insurance_plan_id: fields.get('insurance') || null,
                            },
                        },
                    })
                    : await supabase.auth.signInWithPassword(credentials);
                if (result.error) throw result.error;
                form.reset();
                if (!result.data.session) {
                    status.textContent = 'Check your email to confirm your account, then sign in. If you already have an account, use Sign In.';
                    return;
                }
                try {
                    await ensureProfile(supabase, result.data.user);
                } catch {
                    status.textContent = 'Signed in, but the profile could not be saved. Sign in again to retry.';
                    return;
                }
                window.location.assign('dashboard.html');
            } catch (error) {
                status.textContent = error.message || 'Unable to connect. Please try again.';
            } finally {
                button.disabled = false;
            }
        });
    } catch {
        status.textContent = 'Account service could not load. Refresh the page to retry.';
    }
})();
