const { sequelize, databasePath } = require(`./dbObjects.js`);
const { runMigrations } = require(`./migrations.js`);
const { info } = require(`../utils/writeLog.js`);
const fs = require(`node:fs`);

async function configureSqlitePragmas() {
	// Wait briefly for concurrent writers so bursts do not immediately fail with SQLITE_BUSY.
	await sequelize.query(`PRAGMA busy_timeout = 5000`);
}

async function dbInit({ force = false } = {}) {
	const exists = fs.existsSync(databasePath);

	await configureSqlitePragmas();
	await sequelize.sync({ force });
	await runMigrations();

	if (force) {
		info(`Database reset and synced`);
		return;
	}

	info(exists ? `Database synced` : `Database created and synced`);
}

if (require.main === module) {
	const force = process.argv.includes(`--force`) || process.argv.includes(`-f`);

	dbInit({ force })
		.catch(err => {
			console.error(err);
			process.exitCode = 1;
		})
		.finally(() => sequelize.close());
}

module.exports = { dbInit };
