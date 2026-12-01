(async () => {
    const status = document.getElementById('account-status');
    const button = document.getElementById('signout-button');
    try {
        const { supabase } = await import('./supabaseClient.js');
        const { ensureProfile } = await import('./profile.js');
        const { data, error } = await supabase.auth.getUser();
        if (error || !data.user) {
            status.textContent = 'Browse clinics or sign in to use your account.';
            return;
        }
        button.hidden = false;
        const accountLink = document.getElementById('account-link');
        if (accountLink) {
            accountLink.textContent = 'Dashboard';
            accountLink.href = 'dashboard.html';
        }
        button.addEventListener('click', async () => {
            button.disabled = true;
            const { error } = await supabase.auth.signOut();
            if (error) {
                status.textContent = error.message;
                button.disabled = false;
                return;
            }
            window.location.assign('signin.html');
        });
        await ensureProfile(supabase, data.user);
        const result = await supabase.from('profile').select('user_name').eq('id', data.user.id).single();
        if (result.error) throw result.error;
        status.textContent = 'Signed in as ' + result.data.user_name;
    } catch {
        status.textContent = 'Account details could not load. Refresh to retry.';
    }
})();
