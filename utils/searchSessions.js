// Removes expired temporary Paldeck searches independently of new command activity.
const { Op } = require(`sequelize`);
const { SearchSessions } = require(`../database/dbObjects.js`);

const SEARCH_SESSION_CLEANUP_INTERVAL_MS = 5 * 60 * 1000;

let cleanupInterval = null;

async function cleanupExpiredSearchSessions(now = Date.now()) {
	return SearchSessions.destroy({
		where: {
			expires_at: { [Op.lte]: now },
		},
	});
}

function startSearchSessionCleanup({ intervalMs = SEARCH_SESSION_CLEANUP_INTERVAL_MS } = {}) {
	if (cleanupInterval) {
		return cleanupInterval;
	}

	cleanupInterval = setInterval(() => {
		cleanupExpiredSearchSessions().catch(error => {
			console.error(`[search-sessions] Cleanup failed:`, error);
		});
	}, intervalMs);

	if (typeof cleanupInterval.unref === `function`) {
		cleanupInterval.unref();
	}

	return cleanupInterval;
}

function stopSearchSessionCleanup() {
	if (!cleanupInterval) {
		return;
	}

	clearInterval(cleanupInterval);
	cleanupInterval = null;
}

module.exports = {
	cleanupExpiredSearchSessions,
	startSearchSessionCleanup,
	stopSearchSessionCleanup,
};
