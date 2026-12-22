const { Events } = require(`discord.js`);
const { info, error, warn } = require(`../utils/writeLog.js`);
const { JoinedServers } = require(`../database/dbObjects.js`); // Import the JoinedServers model

module.exports = {
	name: Events.GuildDelete,
	async execute(guild) {
		// Discord emits GuildDelete with available === false during temporary guild outages;
		// keep server records and /updates subscriptions intact unless Paldeck was actually removed.
		if (guild.available === false) {
			warn(`Guild ${guild.id} became temporarily unavailable; preserving stored server settings.`);
			return;
		}

		try {
			// Find and delete the entry from the JoinedServers table
			await JoinedServers.destroy({ where: { guild_id: guild.id } });
			info(`Removed from server: ${guild.name} | ID: ${guild.id}`);
		} catch (err) {
			error(`Failed to update log upon leaving.`, err);
		}
	},
};
