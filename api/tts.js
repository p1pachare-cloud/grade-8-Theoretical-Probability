const VOICE = 'Xb7hH8MSUJpSbSDYk0k2';
const STYLES = {
  celebration: [0.12, 0.45, 0.75],
  encouragement: [0.16, 0.5, 0.65],
  question: [0.2, 0.55, 0.55],
  emphasis: [0.16, 0.5, 0.6],
  thinking: [0.24, 0.6, 0.35],
  statement: [0.2, 0.55, 0.5],
  instruction: [0.2, 0.55, 0.5],
};

export default async function handler(req, res) {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'TTS not configured' });
  }

  const { s = 'question', t } = req.query || {};
  if (!t || !STYLES[s]) {
    return res.status(400).end();
  }

  let text = '';
  try {
    text = Buffer.from(String(t), 'base64url').toString('utf8').trim();
  } catch {
    return res.status(400).end();
  }

  if (text.length < 2 || text.length > 400) {
    return res.status(400).end();
  }

  const [stability, similarity_boost, style] = STYLES[s];
  try {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE}`, {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg',
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability,
          similarity_boost,
          style,
          use_speaker_boost: true,
        },
      }),
    });

    if (!r.ok) {
      return res.status(502).end();
    }

    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable');
    const buf = Buffer.from(await r.arrayBuffer());
    return res.send(buf);
  } catch {
    return res.status(502).end();
  }
}

