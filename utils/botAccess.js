// Centralizes persistent user and server restrictions for interactions and messages.
const { BannedServers, BannedUsers } = require(`../database/dbObjects.js`);

const BAN_CACHE_TTL_MS = 60 * 1000;
const INVALIDATION_HOOKS = [`afterCreate`, `afterUpsert`, `afterDestroy`, `afterBulkCreate`, `afterBulkDestroy`, `afterUpdate`];

let banCache = null;
let banCacheLoadPromise = null;

function invalidateBanCache() {
	banCache = null;
}

for (const hookName of INVALIDATION_HOOKS) {
	BannedUsers.removeHook(hookName, `paldeckBanCache`);
	BannedUsers.addHook(hookName, `paldeckBanCache`, invalidateBanCache);
	BannedServers.removeHook(hookName, `paldeckBanCache`);
	BannedServers.addHook(hookName, `paldeckBanCache`, invalidateBanCache);
}

async function getBanCache() {
	if (banCache && Date.now() - banCache.loadedAt < BAN_CACHE_TTL_MS) {
		return banCache;
	}

	if (!banCacheLoadPromise) {
		// Share a single SQLite refresh across concurrent interactions and invalidate immediately on Sequelize writes.
		banCacheLoadPromise = Promise.all([
			BannedUsers.findAll({ attributes: [`user_id`], raw: true }),
			BannedServers.findAll({ attributes: [`guild_id`], raw: true }),
		]).then(([users, servers]) => {
			banCache = {
				loadedAt: Date.now(),
				servers: new Set(servers.map(row => String(row.guild_id))),
				users: new Set(users.map(row => String(row.user_id))),
			};
			return banCache;
		}).finally(() => {
			banCacheLoadPromise = null;
		});
	}

	return banCacheLoadPromise;
}

async function isBannedUser(userId) {
	if (!userId) {
		return false;
	}

	const cache = await getBanCache();
	return cache.users.has(String(userId));
}

async function isBannedServer(guildId) {
	if (!guildId) {
		return false;
	}

	const cache = await getBanCache();
	return cache.servers.has(String(guildId));
}

async function blockedSubject({ guildId = null, userId = null } = {}) {
	if (!userId && !guildId) {
		return null;
	}

	const cache = await getBanCache();

	if (userId && cache.users.has(String(userId))) {
		return `user`;
	}

	return guildId && cache.servers.has(String(guildId)) ? `server` : null;
}

function interactionBlockedSubject(interaction) {
	return blockedSubject({
		guildId: interaction.guildId,
		userId: interaction.user?.id,
	});
}

function messageBlockedSubject(message) {
	return blockedSubject({
		guildId: message.guildId,
		userId: message.author?.id,
	});
}

module.exports = {
	blockedSubject,
	interactionBlockedSubject,
	invalidateBanCache,
	isBannedServer,
	isBannedUser,
	messageBlockedSubject,
};
