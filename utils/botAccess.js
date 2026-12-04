// Centralizes persistent user and server restrictions for interactions and messages.
const { BannedServers, BannedUsers } = require(`../database/dbObjects.js`);

async function isBannedUser(userId) {
	if (!userId) {
		return false;
	}

	return Boolean(await BannedUsers.findByPk(String(userId), {
		attributes: [`user_id`],
	}));
}

async function isBannedServer(guildId) {
	if (!guildId) {
		return false;
	}

	return Boolean(await BannedServers.findByPk(String(guildId), {
		attributes: [`guild_id`],
	}));
}

async function blockedSubject({ guildId = null, userId = null } = {}) {
	const [userBanned, serverBanned] = await Promise.all([
		isBannedUser(userId),
		isBannedServer(guildId),
	]);

	if (userBanned) {
		return `user`;
	}

	return serverBanned ? `server` : null;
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
	isBannedServer,
	isBannedUser,
	messageBlockedSubject,
};
