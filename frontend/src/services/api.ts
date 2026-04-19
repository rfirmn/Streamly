const BASE_URL = '/api';

export const streamlyApi = {
    async startScraper(username: string) {
        const res = await fetch(`${BASE_URL}/scraper/start`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username })
        });
        return res.json();
    },

    async getInsights(username: string) {
        const res = await fetch(`${BASE_URL}/insights?username=${username}`);
        return res.json();
    }
};
