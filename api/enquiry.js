export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { name, email, phone, subject, budget, timeline, message } = req.body || {};

    if (!name || !email || !subject || !message) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const rawUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

    if (!rawUrl || !supabaseKey) {
        return res.status(500).json({ error: 'Supabase environment variables not configured' });
    }

    // Strip whitespace, trailing slashes, and any accidental /rest/v1 suffix
    const supabaseUrl = rawUrl.trim().replace(/\/+$/, '').replace(/\/rest\/v1$/i, '');

    try {
        const response = await fetch(`${supabaseUrl}/rest/v1/enquiries`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'apikey': supabaseKey,
                'Authorization': `Bearer ${supabaseKey}`,
                'Prefer': 'return=minimal'
            },
            body: JSON.stringify({
                name: String(name).trim(),
                email: String(email).trim(),
                phone: phone ? String(phone).trim() : null,
                subject: String(subject).trim(),
                budget: budget ? String(budget).trim() : null,
                timeline: timeline ? String(timeline).trim() : null,
                message: String(message).trim(),
                status: 'new'
            })
        });

        if (!response.ok) {
            const errText = await response.text();
            return res.status(response.status).json({ error: errText });
        }

        return res.status(201).json({ success: true });
    } catch (error) {
        return res.status(500).json({ error: 'Failed to store enquiry' });
    }
}
