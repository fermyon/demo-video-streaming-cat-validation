import { el, mount } from 'https://cdn.jsdelivr.net/npm/redom@4.3.0/dist/redom.es.min.js';
import { Hls } from 'https://cdn.jsdelivr.net/npm/hls.js@1.5.8/+esm';

// Global state model
const model = {
    state: {
        token: null,
        blockedCountries: [],
    },
};

// List of allowed countries
const countries = [
    { name: 'USA', code: 'us', emoji: '🇺🇸' },
    { name: 'UK', code: 'uk', emoji: '🇬🇧' },
    { name: 'Japan', code: 'jp', emoji: '🇯🇵' },
    { name: 'Germany', code: 'de', emoji: '🇩🇪' },
];

// Build UI
const app = el('div.p-4.md:p-8.bg-gray-950.min-h-screen.text-white.font-sans.flex.flex-col',
    el('header.mb-8.text-center',
        el('h1.text-3xl.md:text-4xl.font-bold.text-purple-500.drop-shadow-lg', 'CAT Validation Sample 🎬')
    ),
    el('main.container.mx-auto.flex.flex-col.gap-6',
        // Tabbed navigation
        el('div.flex.gap-2.mb-4',
            el('button.tab-btn#tab-token.px-4.py-2.md:px-6.md:py-3.rounded-t-lg.font-medium.transition-colors.duration-200.bg-purple-600', 'Token Management'),
            el('button.tab-btn#tab-stream.px-4.py-2.md:px-6.md:py-3.rounded-t-lg.font-medium.transition-colors.duration-200.bg-gray-800.hover:bg-gray-700', 'Stream Playback')
        ),

        // Tab content
        el('div.bg-gray-800.rounded-b-3xl.rounded-tr-3xl.shadow-2xl.p-4.md:p-6',
            // Token Management section
            el('div.tab-content#content-token.block',
                el('h2.text-xl.md:text-2xl.font-semibold.mb-4.text-gray-200', 'Token Management'),
                el('div.flex.flex-col.gap-6',
                    el('div',
                        el('h3.text-lg.md:text-xl.font-semibold.mb-2', 'Generate Token'),
                        el('label.text-gray-400.text-sm.mb-1', 'Select Countries to Allow for the Token'),
                        el('div.grid.grid-cols-2.gap-3.mt-2#country-checkbox-group',
                            ...countries.map(country => el('div.flex.items-center.gap-2',
                                el('input.form-checkbox.h-4.w-4.md:h-5.md:w-5.text-purple-600.rounded-md.focus:ring-2.focus:ring-purple-500', { type: 'checkbox', id: `country-${country.code}`, value: country.code, checked: true }),
                                el('label.text-white', { for: `country-${country.code}` }, `${country.name} ${country.emoji}`)
                            ))
                        ),
                        el('div.flex.flex-col.mt-4',
                            el('button.btn#get-token.bg-purple-600.hover:bg-purple-500.text-white.font-medium.rounded-xl.px-4.py-2.md:px-6.md:py-3.transition-colors.duration-200', 'Generate New Access Token 🔑')
                        ),
                        el('div.mt-4',
                            el('div.text-gray-400.text-sm.mb-1', 'Current Token:'),
                            el('span.token.font-mono.text-xs.md:text-sm.text-purple-300.bg-white/5.px-3.py-1.md:px-4.md:py-2.rounded-lg.tracking-wide#token-display', 'No token loaded')
                        )
                    ),
                    el('hr.border-gray-700.my-2'),
                    el('div',
                        el('h3.text-lg.md:text-xl.font-semibold.mb-2', 'Global Country Blocklist'),
                        el('label.text-gray-400.text-sm.mb-1', 'Toggle Countries to Block/Unblock'),
                        el('div.grid.grid-cols-2.gap-3.mt-2#blocklist-checkbox-group',
                            ...countries.map(country => el('div.flex.items-center.gap-2',
                                el('input.form-checkbox.block-checkbox.h-4.w-4.md:h-5.md:w-5.text-red-600.rounded-md.focus:ring-2.focus:ring-red-500', { type: 'checkbox', id: `block-${country.code}`, value: country.code }),
                                el('label.text-white', { for: `block-${country.code}` }, `${country.name} ${country.emoji}`)
                            ))
                        ),
                        el('div.flex.gap-3.mt-4',
                            el('button.btn#clear-blocklist.bg-gray-600.hover:bg-gray-500.text-white.font-medium.rounded-xl.px-4.py-2.md:px-6.md:py-3.transition-colors.duration-200', 'Clear Blocklist')
                        )
                    )
                )
            ),

            // Stream Playback section
            el('div.tab-content#content-stream.hidden',
                el('h2.text-xl.md:text-2xl.font-semibold.mb-4.text-gray-200', 'Stream Playback'),
                el('div.flex.flex-col.gap-4',
                    el('div.flex.flex-col',
                        el('label.text-gray-400.text-sm.mb-1', 'Streaming Location'),
                        el('select#country-select.bg-gray-700.text-white.rounded-lg.px-3.py-2.md:px-4.md:py-3.focus:outline-none.focus:ring-2.focus:ring-purple-500.transition-all.duration-200',
                            ...countries.map(country => el('option', { value: country.code }, `${country.name} ${country.emoji}`))
                        )
                    ),
                    el('div.flex.flex-col',
                        el('label.text-gray-400.text-sm.mb-1', 'Start Playback'),
                        el('button.btn#play-live.bg-emerald-600.hover:bg-emerald-500.text-white.font-medium.rounded-xl.px-4.py-2.md:px-6.md:py-3.disabled:opacity-50.disabled:cursor-not-allowed.transition-colors.duration-200', { disabled: true }, 'Play Stream')
                    )
                ),
                // Video Player and Logs moved here
                el('div.mt-6.grid.grid-cols-1.lg:grid-cols-1.gap-6',
                    el('div.bg-gray-800.rounded-3xl.shadow-2xl.p-4.relative',
                        el('div.text-sm.text-gray-400.mb-2', 'Live Player'),
                        el('video#player.w-full.rounded-2xl.bg-black.controls', { controls: true }),
                        el('div#player-error-overlay.absolute.inset-0.bg-black/80.rounded-2xl.flex.items-center.justify-center.z-10.hidden.transition-opacity',
                            el('span.text-xl.md:text-2xl.font-bold.text-red-400.text-center', 'Access Error')
                        )
                    ),
                    el('div.bg-gray-800.rounded-3xl.shadow-2xl.p-4.flex.flex-col.flex-grow',
                        el('div.text-sm.text-gray-400.mb-2', 'Status / Logs'),
                        el('pre.log#log.flex-1.overflow-auto.bg-black/20.rounded-lg.p-4.text-slate-300.text-sm.font-mono.leading-snug.whitespace-pre-wrap', '')
                    )
                )
            )
        )
    )
);

mount(document.getElementById('app'), app);

// Helpers
function log(msg) {
    const box = document.getElementById('log');
    const time = new Date().toISOString().split('T')[1].slice(0, 8);
    const newLogEntry = `[${time}] ${msg}`;

    const existingLogs = box.textContent.split('\n').filter(line => line.trim() !== '');

    const updatedLogs = [newLogEntry, ...existingLogs];

    const finalLogs = updatedLogs.slice(0, 5);

    box.textContent = finalLogs.join('\n');
}

// UI references
const tokenBtn = document.getElementById('get-token');
const playBtn = document.getElementById('play-live');
const tokenDisplay = document.getElementById('token-display');
const videoEl = document.getElementById('player');
const countrySelect = document.getElementById('country-select');
const playerErrorOverlay = document.getElementById('player-error-overlay');
const tabButtons = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');
const blocklistCheckboxes = document.querySelectorAll('.block-checkbox');
const clearBlocklistBtn = document.getElementById('clear-blocklist');

let hls = null;

// Utility function to set up the HLS player
function setupHlsPlayer(manifestUrl, token, country) {
    playerErrorOverlay.classList.add('hidden');

    if (hls) {
        hls.destroy();
        hls = null;
        log('Existing HLS instance destroyed.');
    }

    if (Hls.isSupported()) {
        log('Starting HLS playback...');
        hls = new Hls({
            xhrSetup: (xhr, url) => {
                xhr.setRequestHeader('Authorization', `Bearer ${token}`);
                xhr.setRequestHeader('X-Country', country);
            },
        });

        hls.on(Hls.Events.MANIFEST_PARSED, () => {
            log('Manifest parsed. Playing video...');
            videoEl.play();
        });

        hls.on(Hls.Events.ERROR, (ev, data) => {
            const errorDetails = data.details || 'unknown error';
            log(`HLS error: ${errorDetails} (${data.type})`);

            if (data.response && data.response.code === 403) {
                log('Playback failed: Unauthorized access (403).');
                playBtn.disabled = false;
                playerErrorOverlay.classList.remove('hidden');
                if (hls) { hls.destroy(); }
            } else if (data.fatal) {
                hls.destroy();
                log('Fatal error. HLS instance destroyed.');
            }
        });

        hls.loadSource(manifestUrl);
        hls.attachMedia(videoEl);
    } else if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {
        log('Hls.js not supported. Using native playback.');
        videoEl.src = manifestUrl + '?token=' + encodeURIComponent(token);
        videoEl.addEventListener('loadedmetadata', () => videoEl.play());
    } else {
        log('HLS is not supported in this browser.');
    }
}

// Tab switching logic
tabButtons.forEach(button => {
    button.addEventListener('click', () => {
        tabButtons.forEach(btn => btn.classList.remove('bg-purple-600', 'hover:bg-gray-700'));
        tabButtons.forEach(btn => btn.classList.add('bg-gray-800', 'hover:bg-gray-700'));
        button.classList.add('bg-purple-600');
        button.classList.remove('bg-gray-800', 'hover:bg-gray-700');

        tabContents.forEach(content => content.classList.add('hidden'));
        const targetId = button.id.replace('tab-', 'content-');
        document.getElementById(targetId).classList.remove('hidden');
    });
});

// Button actions
tokenBtn.addEventListener('click', async () => {
    try {
        log('Requesting new token from API...');
        const allowedCountries = Array.from(document.querySelectorAll('#country-checkbox-group input:checked'))
            .map(checkbox => checkbox.value);

        if (allowedCountries.length === 0) {
            log('Please select at least one country to generate a token.');
            return;
        }

        const payload = { countries: allowedCountries };

        const response = await fetch('/api/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        const data = await response.json();
        const tok = data.token;
        model.state.token = tok;
        tokenDisplay.textContent = '***' + tok.slice(-4);
        tokenDisplay.classList.add('text-purple-300');
        tokenDisplay.classList.remove('text-red-400');
        log('Token fetched successfully.');
        playBtn.disabled = false;
    } catch (err) {
        log('Error fetching token: ' + err.message);
    }
});

playBtn.addEventListener('click', async () => {
    if (!model.state.token) {
        log('No token available. Please get a token first.');
        return;
    }
    const selectedCountry = countrySelect.value;
    log(`Fetching manifest for ${selectedCountry.toUpperCase()}...`);
    const manifestUrl = 'media/playlist.m3u8';
    setupHlsPlayer(manifestUrl, model.state.token, selectedCountry);
});

// Update stream when country selection changes
countrySelect.addEventListener('change', () => {
    if (model.state.token) {
        const selectedCountry = countrySelect.value;
        log(`Country changed to ${selectedCountry.toUpperCase()}. Restarting stream...`);
        const manifestUrl = 'media/playlist.m3u8';
        setupHlsPlayer(manifestUrl, model.state.token, selectedCountry);
    }
});

// Sync UI on load and handle blocklist changes
async function syncBlocklistUI() {
    try {
        log('Fetching global blocklist from API...');
        const response = await fetch('/api/blocking-data');
        if (!response.ok) throw new Error('Failed to fetch blocklist');
        const data = await response.json();
        const blockedCountries = data.countries || [];
        model.state.blockedCountries = blockedCountries;
        log(`Current blocklist: ${blockedCountries.join(', ') || 'None'}`);

        blocklistCheckboxes.forEach(checkbox => {
            checkbox.checked = blockedCountries.includes(checkbox.value);
        });
    } catch (err) {
        log('Error syncing blocklist: ' + err.message);
    }
}

async function updateBlocklist(countryCode, isBlocked) {
    const method = isBlocked ? 'POST' : 'DELETE';
    log(`${isBlocked ? 'Adding' : 'Removing'} ${countryCode.toUpperCase()} ${isBlocked ? 'to' : 'from'} blocklist...`);
    try {
        const payload = { blockingType: 'country', values: [countryCode] };
        const response = await fetch('/api/blocking-data/simple/country', {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        if (response.ok) {
            log(`${countryCode.toUpperCase()} ${isBlocked ? 'added to' : 'removed from'} global blocklist.`);
            // After a successful update, re-sync the UI
            syncBlocklistUI();
        } else {
            const error = await response.text();
            log(`Error ${isBlocked ? 'adding' : 'removing'} country: ${error}`);
            // Revert checkbox state on error
            syncBlocklistUI();
        }
    } catch (err) {
        log(`Network error: ${err.message}`);
        // Revert checkbox state on network error
        syncBlocklistUI();
    }
}

blocklistCheckboxes.forEach(checkbox => {
    checkbox.addEventListener('change', (event) => {
        // Optimistically set the checkbox state
        event.target.checked = event.target.checked;
        updateBlocklist(event.target.value, event.target.checked);
    });
});

clearBlocklistBtn.addEventListener('click', async () => {
    try {
        // Fetch the entire list of currently blocked countries
        const response = await fetch('/api/blocking-data');
        if (!response.ok) throw new Error('Failed to fetch blocklist for clearing');
        const data = await response.json();
        const allBlockedCountries = data.countries || [];

        if (allBlockedCountries.length === 0) {
            log('Blocklist is already empty. Nothing to clear.');
            return;
        }

        log('Clearing all countries from global blocklist...');
        const clearResponse = await fetch('/api/blocking-data/simple/country', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ blockingType: 'country', values: allBlockedCountries }),
        });

        if (clearResponse.ok) {
            log('Global blocklist cleared successfully.');
            syncBlocklistUI();
        } else {
            const error = await clearResponse.text();
            log(`Error clearing blocklist: ${error}`);
        }
    } catch (err) {
        log('Network error when clearing blocklist: ' + err.message);
    }
});

// Initial sync on page load
document.addEventListener('DOMContentLoaded', syncBlocklistUI);