import { ApiError, getAuthenticatedUser, getAccessToken } from '../lib/hevy-api.js';
import { readLift } from '../lib/hevy-lift.js';

// Read one exact template for the authenticated viewer. Return neither raw
// sets nor any other profile fields, workout notes, history or credentials.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'GET') return res.status(405).json({ error: 'GET only' });
  const id = req.query?.id;
  if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{1,100}$/.test(id))
    return res.status(400).json({ error: 'Invalid template' });
  try {
    const user = await getAuthenticatedUser(req);
    const token = await getAccessToken(user);
    const signal = AbortSignal.timeout(10500);
    const get = async (path) => {
      const response = await fetch('https://api.hevyapp.com/v1/' + path, {
        headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' },
        signal,
      });
      if (!response.ok) throw new ApiError(response.status, 'Hevy data unavailable');
      return response.json();
    };
    return res.status(200).json(await readLift(id, get));
  } catch (error) {
    return res
      .status([401, 403, 409, 429, 503].includes(error?.status) ? error.status : 502)
      .json({ error: 'Lift history unavailable' });
  }
}
