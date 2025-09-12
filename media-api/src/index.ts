// For AutoRouter documentation refer to https://itty.dev/itty-router/routers/autorouter
import { AutoRouter, IRequest } from 'itty-router';

let router = AutoRouter();

router.get('/media/:path', async (request: IRequest) => {
    const token = request.headers.get('Authorization')?.split(' ')[1]; // Assuming Bearer token
    const country = request.headers.get('X-Country');
    const userAgent = request.headers.get('User-Agent');
    const clientIp = request.headers.get('X-Forwarded-For') || '127.0.0.1';

    // Check if token and country are present
    if (!token || !country) {
        return new Response('Unauthorized Access: Missing token or country header', {
            status: 403,
        });
    }

    const validationPayload = {
        token: token,
        url: `https://my-streaming.api/media/${request.params.path}`,
        method: request.method,
        issuer: "http://issuer.local",
        headers: {
            "User-Agent": userAgent,
            "X-FWF-Custom-Header": "Lorem"
        },
        validate_not_before: true,
        validate_expiration: true,
        audience: "streaming-api-1",
        // Simulated IP, in real scenarios this should be the actual client IP
        client_ip: "127.0.0.1",
        country: country,
    };

    const validationResponse = await fetch('https://cat-validator.spin.internal/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validationPayload),
    });

    if (validationResponse.ok) {

        // If request is for m3u8, handle it so that we can simulate a live stream
        if (request.params.path.endsWith('.m3u8')) {
            const liveStreamManifest = getLiveStreamManifest();
            return new Response(liveStreamManifest, {
                headers: { 'Content-Type': 'application/vnd.apple.mpegurl' },
            });
        }
        // for other requests we proxy the static file server
        const fileResponse = await fetch(`https://media-fileserver.spin.internal/media/${request.params.path}`);
        if (!fileResponse.ok) {
            if (fileResponse.status === 404) {
                return new Response('File Not Found', { status: 404 });
            } else {
                console.error("Error fetching media file:", await fileResponse.text());
                return new Response('Error fetching media file', { status: 500 });
            }
        }

        // TODO: Stream the response
        return new Response(await fileResponse.arrayBuffer(), {
            status: fileResponse.status,
            headers: { 'Content-Type': fileResponse.headers.get('Content-Type') || 'application/octet-stream' },
        });
    } else {
        let errorReason = await validationResponse.text();
        console.error("Token validation failed:", errorReason);
        return new Response(JSON.stringify({ error: 'Unauthorized Access: Token validation failed', reason: errorReason }), {
            status: 403,
        });
    }
});

//@ts-ignore
addEventListener('fetch', (event: FetchEvent) => {
    event.respondWith(router.fetch(event.request));
});

function getLiveStreamManifest() {
    // Segments and their durations from the actual manifest
    const segments = [
        { name: 'video-two0.ts', duration: 8.341667 },
        { name: 'video-two1.ts', duration: 8.341667 },
        { name: 'video-two2.ts', duration: 8.341667 },
        { name: 'video-two3.ts', duration: 8.341667 },
        { name: 'video-two4.ts', duration: 8.341667 },
        { name: 'video-two5.ts', duration: 8.341667 },
        { name: 'video-two6.ts', duration: 8.341667 },
        { name: 'video-two7.ts', duration: 2.068733 }
    ];

    // Calculate the total duration of the entire video loop
    const totalDuration = segments.reduce((sum, seg) => sum + seg.duration, 0);

    // Define the window size (how many segments to include in the manifest)
    const windowSize = 4;

    // Get the current time in seconds since the epoch
    const nowInSeconds = Date.now() / 1000;

    // Find the current position in the video loop
    const timeInLoop = nowInSeconds % totalDuration;

    // Determine the current media sequence number
    let cumulativeDuration = 0;
    let mediaSequence = 0;
    for (let i = 0; i < segments.length; i++) {
        const nextCumulativeDuration = cumulativeDuration + segments[i].duration;
        if (timeInLoop >= cumulativeDuration && timeInLoop < nextCumulativeDuration) {
            mediaSequence = i;
            break;
        }
        cumulativeDuration = nextCumulativeDuration;
    }

    let manifest = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:8
#EXT-X-MEDIA-SEQUENCE:${mediaSequence}
#EXT-X-INDEPENDENT-SEGMENTS`;

    // Generate the sliding window of segments
    for (let i = 0; i < windowSize; i++) {
        const segmentIndex = (mediaSequence + i) % segments.length;
        const segment = segments[segmentIndex];
        manifest += `\n#EXTINF:${segment.duration},\n/media/${segment.name}`;
    }

    return manifest;
}