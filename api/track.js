export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { page_path, referrer } = req.body || {};
    const rawUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

    if (!rawUrl || !supabaseKey) {
        return res.status(200).json({ skipped: true, reason: 'missing_env' });
    }

    const supabaseUrl = rawUrl.trim().replace(/\/+$/, '').replace(/\/rest\/v1$/i, '');

    try {
        const response = await fetch(`${supabaseUrl}/rest/v1/page_views`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'apikey': supabaseKey,
                'Authorization': `Bearer ${supabaseKey}`,
                'Prefer': 'return=minimal'
            },
            body: JSON.stringify({
                page_path: String(page_path || '/').slice(0, 200),
                referrer: referrer ? String(referrer).slice(0, 300) : null,
                user_agent: (req.headers['user-agent'] || '').slice(0, 300)
            })
        });

        if (!response.ok) {
            const errText = await response.text();
            return res.status(response.status).json({ error: errText });
        }

        return res.status(201).json({ success: true });
    } catch (error) {
        return res.status(500).json({ error: 'Failed to record page view' });
    }
}
