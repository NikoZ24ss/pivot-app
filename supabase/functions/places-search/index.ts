// Server-side proxy for Google Places API (New) Text Search.
//
// The Google Places API key can't be restricted to specific iOS/Android app
// bundles the way Maps/other Google APIs can, so it must never ship in the
// client bundle — it lives only as the GOOGLE_PLACES_API_KEY function secret
// (`supabase secrets set GOOGLE_PLACES_API_KEY=...`), never in .env.local.
//
// Requires an authenticated Supabase session (the client's anon-key JWT is
// not enough on its own) so this endpoint can't be used as an open,
// unauthenticated proxy for someone else's Google billing.

import { createClient } from 'jsr:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

type SearchRequestBody = {
  query?: unknown;
  lat?: unknown;
  lng?: unknown;
};

type GooglePlace = {
  displayName?: { text?: string };
  formattedAddress?: string;
  location?: { latitude?: number; longitude?: number };
};

type PlaceResult = {
  name: string;
  address: string;
  lat: number;
  lng: number;
};

function jsonResponse(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const googlePlacesApiKey = Deno.env.get('GOOGLE_PLACES_API_KEY');

  if (!supabaseUrl || !supabaseAnonKey || !googlePlacesApiKey) {
    console.error('places-search: missing required environment configuration');
    return jsonResponse({ error: 'Server misconfigured' }, 500);
  }

  // Reject anonymous callers: forward the caller's own Authorization header
  // and require it to resolve to a real user, not just a valid anon key.
  const authHeader = req.headers.get('Authorization') ?? '';
  const supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } },
  });

  const {
    data: { user },
    error: userError,
  } = await supabaseClient.auth.getUser();

  if (userError || !user) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  let body: SearchRequestBody;
  try {
    body = await req.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON body' }, 400);
  }

  const query = typeof body.query === 'string' ? body.query.trim() : '';
  if (!query) {
    return jsonResponse({ error: 'query is required' }, 400);
  }

  const lat = typeof body.lat === 'number' ? body.lat : undefined;
  const lng = typeof body.lng === 'number' ? body.lng : undefined;

  const googleRequestBody: Record<string, unknown> = { textQuery: query };
  if (lat != null && lng != null) {
    // Location bias only nudges ranking toward nearby results — it does not
    // constrain results to the area, and it is never used as the venue's
    // stored coordinates. Those always come from the selected place itself.
    googleRequestBody.locationBias = {
      circle: { center: { latitude: lat, longitude: lng }, radius: 20000 },
    };
  }

  let googleResponse: Response;
  try {
    googleResponse = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': googlePlacesApiKey,
        'X-Goog-FieldMask': 'places.displayName,places.formattedAddress,places.location',
      },
      body: JSON.stringify(googleRequestBody),
    });
  } catch (err) {
    console.error('places-search: Google Places request failed', err);
    return jsonResponse({ error: 'Failed to reach Google Places' }, 502);
  }

  if (!googleResponse.ok) {
    const errorBody = await googleResponse.text();
    console.error('places-search: Google Places error', googleResponse.status, errorBody);
    return jsonResponse({ error: 'Google Places request failed' }, 502);
  }

  const googleData: { places?: GooglePlace[] } = await googleResponse.json();

  const results: PlaceResult[] = (googleData.places ?? [])
    .filter((place) => place.displayName?.text && place.location?.latitude != null && place.location?.longitude != null)
    .map((place) => ({
      name: place.displayName!.text!,
      address: place.formattedAddress ?? '',
      lat: place.location!.latitude!,
      lng: place.location!.longitude!,
    }));

  return jsonResponse({ results }, 200);
});
