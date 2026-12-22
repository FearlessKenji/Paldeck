// Resolves the configured suggestions channel ID with a cached SQLite fallback for older setups.
const config = require(`../config/configCheck.js`);
const { Channels } = require(`../database/dbObjects.js`);
const { getConfiguredSuggestionsChannelId } = require(`./configValues.js`);

const FALLBACK_CACHE_TTL_MS = 60 * 1000;

let fallbackLoadedAt = 0;
let fallbackChannelId = null;
let fallbackLoadPromise = null;

function invalidateSuggestionsChannelCache() {
	fallbackLoadedAt = 0;
	fallbackChannelId = null;
}

for (const hookName of [`afterCreate`, `afterUpsert`, `afterDestroy`, `afterBulkCreate`, `afterBulkDestroy`, `afterUpdate`]) {
	Channels.removeHook(hookName, `paldeckSuggestionsChannelCache`);
	Channels.addHook(hookName, `paldeckSuggestionsChannelCache`, invalidateSuggestionsChannelCache);
}

async function getSuggestionsChannelId(runtimeConfig = config) {
	const configuredId = getConfiguredSuggestionsChannelId(runtimeConfig);

	if (configuredId) {
		return configuredId;
	}

	if (fallbackLoadedAt && Date.now() - fallbackLoadedAt < FALLBACK_CACHE_TTL_MS) {
		return fallbackChannelId;
	}

	if (!fallbackLoadPromise) {
		fallbackLoadPromise = Channels.findOne({
			attributes: [`id`],
			where: { name: `Suggestions` },
		}).then(record => {
			fallbackChannelId = record?.id || null;
			fallbackLoadedAt = Date.now();
			return fallbackChannelId;
		}).finally(() => {
			fallbackLoadPromise = null;
		});
	}

	return fallbackLoadPromise;
}

module.exports = {
	getSuggestionsChannelId,
	invalidateSuggestionsChannelCache,
};
