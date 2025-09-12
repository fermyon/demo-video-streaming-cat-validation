import { AutoRouter, IRequest } from 'itty-router';

const router = AutoRouter();

router.post('/api/token', async (request: IRequest) => {
    let data = await request.json();

    if (!Array.isArray(data.countries) || data.countries.length === 0 || !data.countries.every((c: any) => typeof c === 'string')) {
        return new Response('Invalid countries', {
            status: 400,
        });
    }

    const response = await fetch('https://cat-validator.spin.internal/api/tests/tokens', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            "issuer": "http://issuer.local",
            "subject": "user-1",
            "audience": "streaming-api-1",
            "countries": data.countries,
            "expiration_in_hours": 6,
            "token_identifier": "streaming-api-token-1"
        })
    })

    if (!response.ok) {
        console.error("Error from cat-validator:", await response.text());
        return new Response('Error generating token', {
            status: 500,
        });
    }

    return response;

});

router.post('/api/blocking-data/simple/country', async (request: IRequest) => {
    let data = await request.json();
    console.log("Received countries to add to blocklist:", data.values);

    // Validate the input data
    if (!Array.isArray(data.values) || !data.values.every((v: any) => typeof v === 'string')) {
        return new Response('Invalid request: "values" must be an array of strings.', {
            status: 400,
        });
    }

    // Forward the request to the cat-validator API
    const response = await fetch('https://cat-validator.spin.internal/api/blocking-data/simple/country', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });

    if (response.ok) {
        return new Response('Countries added to blocklist successfully.', {
            status: 200,
        });
    } else {
        console.error("Error adding countries to blocklist:", await response.text());
        return new Response('Error adding countries to blocklist.', {
            status: 500,
        });
    }
});

router.delete('/api/blocking-data/simple/country', async (request: IRequest) => {
    let data = await request.json();
    console.log("Received countries to remove from blocklist:", data.values);

    // Validate the input data
    if (!Array.isArray(data.values) || !data.values.every((v: any) => typeof v === 'string')) {
        return new Response('Invalid request: "values" must be an array of strings.', {
            status: 400,
        });
    }

    // Forward the DELETE request to the cat-validator API
    const response = await fetch('https://cat-validator.spin.internal/api/blocking-data/simple/country', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });

    if (response.ok) {
        return new Response('Countries removed from blocklist successfully.', {
            status: 200,
        });
    } else {
        console.error("Error removing countries from blocklist:", await response.text());
        return new Response('Error removing countries from blocklist.', {
            status: 500,
        });
    }
});

router.get('/api/blocking-data/', async () => {
    const response = await fetch('https://cat-validator.spin.internal/api/blocking-data/');

    if (!response.ok) {
        console.error("Error fetching blocking data:", await response.text());
        return new Response('Error fetching blocking data', {
            status: 500,
        });
    }

    const data = await response.json();
    return new Response(JSON.stringify({ countries: data.countries }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
    });
})

// @ts-ignore
addEventListener('fetch', (event: FetchEvent) => {
    event.respondWith(router.fetch(event.request));
});
