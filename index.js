// Load .env before importing database modules because they select the plaintext
// or SQLCipher driver during module initialization.
require(`./config/configCheck.js`);

const { Client, Collection, GatewayIntentBits, ActivityType, Events, Options, Partials } = require(`discord.js`);
const { initCrashHandlers, startLogCleanup, stopLogCleanup, warn, info, error } = require(`./utils/writeLog.js`);
const { CronJob } = require(`cron`);
const path = require(`node:path`);
const fs = require(`node:fs`);
const { loadCommandCollection } = require(`./utils/commandLoader.js`);
const { dbInit } = require(`./database/dbInit.js`);
const { sequelize } = require(`./database/dbObjects.js`);
const {
	cleanupExpiredSearchSessions,
	startSearchSessionCleanup,
	stopSearchSessionCleanup,
} = require(`./utils/searchSessions.js`);

initCrashHandlers();
startLogCleanup({ runImmediately: true });

// Create a new client instance with bounded caches so long-running memory stays flat across servers.
const client = new Client({
	intents: [GatewayIntentBits.DirectMessages, GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages],
	makeCache: Options.cacheWithLimits({
		...Options.DefaultMakeCacheSettings,
		MessageManager: 10,
	}),
	partials: [Partials.Channel],
	sweepers: {
		...Options.DefaultSweeperSettings,
		messages: {
			interval: 1800,
			lifetime: 900,
		},
	},
});

// Prevent unhandled Discord gateway or shard errors from terminating the process.
client.on(Events.Error, err => {
	error(`Discord client error.`, err);
});

client.on(Events.ShardError, (err, shardId) => {
	error(`Discord shard ${shardId} encountered an error.`, err);
});

client.commands = new Collection();
const foldersPath = path.join(__dirname, `commands`);
loadCommandCollection(client.commands, foldersPath, { warn });

// Event handler
const eventsPath = path.join(__dirname, `events`);
const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith(`.js`));

async function executeEvent(event, args) {
	try {
		await event.execute(...args);
	} catch (err) {
		error(`There was an error while running the ${event.name} event.`, err);
	}
}

for (const file of eventFiles) {
	const filePath = path.join(eventsPath, file);
	const event = require(filePath);
	if (event.once) {
		client.once(event.name, (...args) => executeEvent(event, args));
	} else {
		client.on(event.name, (...args) => executeEvent(event, args));
	}
}

function setStatus() {
	if (!client.user) {
		return;
	}

	client.user.setActivity({
		type: ActivityType.Playing,
		name: `with pals in ${client.guilds.cache.size} servers`,
	});
}

const updateStatus = new CronJob(`*/10 * * * *`, setStatus);

client.once(Events.ClientReady, () => {
	setStatus();
	updateStatus.start();
});

let shuttingDown = false;
const SHUTDOWN_TIMEOUT_MS = 8000;

async function shutdown() {
	if (shuttingDown) {
		return;
	}

	shuttingDown = true;
	info(`Stopping bot...`);
	updateStatus.stop();
	stopLogCleanup();
	stopSearchSessionCleanup();

	// Ensure PM2 restarts cannot hang indefinitely if a socket or database close stalls.
	const forceExitTimer = setTimeout(() => process.exit(0), SHUTDOWN_TIMEOUT_MS);
	if (typeof forceExitTimer.unref === `function`) {
		forceExitTimer.unref();
	}

	try {
		await client.destroy();
		await sequelize.close();
	} catch (err) {
		error(`Error during graceful shutdown.`, err);
	} finally {
		clearTimeout(forceExitTimer);
		process.exit(0);
	}
}

async function start() {
	try {
		await dbInit();
		await cleanupExpiredSearchSessions();
		startSearchSessionCleanup();
		await client.login(process.env.TOKEN);
	} catch (err) {
		error(`Failed to start Paldeck.`, err);
		updateStatus.stop();
		stopLogCleanup();
		stopSearchSessionCleanup();
		await client.destroy().catch(() => null);
		await sequelize.close().catch(() => null);
		process.exit(1);
	}
}

start();

process.on(`SIGINT`, shutdown);
process.on(`SIGTERM`, shutdown);
process.on(`SIGUSR2`, shutdown);
