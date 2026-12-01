// Profile metadata contains display preferences only. RLS authorizes by Auth ID.
export async function ensureProfile(supabase, user) {
    const { data: existing, error: readError } = await supabase
        .from('profile').select('id').eq('id', user.id).maybeSingle();
    if (readError) throw readError;
    if (existing) return;
    const metadata = user.user_metadata ?? {};
    const plan = Number(metadata.insurance_plan_id);
    const { error } = await supabase.from('profile').upsert({
        id: user.id,
        user_name: metadata.user_name?.trim() || 'Student',
        insurance_plan_id: Number.isSafeInteger(plan) && plan > 0 ? plan : null,
    }, { onConflict: 'id', ignoreDuplicates: true });
    if (error) throw error;
}
