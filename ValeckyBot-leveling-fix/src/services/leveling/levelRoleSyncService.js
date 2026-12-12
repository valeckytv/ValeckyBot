import { logger } from '../../utils/logger.js';
import { getLevelingConfig, getUserLevelData, saveLevelingConfig, saveUserLevelData, calculateTotalXp } from './leveling.js';
import { botConfig, resolveRole, syncLevelRoles } from '../../config/bot.js';

import { getUserLevelPrefix } from '../../utils/database/keys.js';

export async function listLevelUserIds(client, guildId) {
    if (!client.db?.list) return [];

    const prefixes = [getUserLevelPrefix(guildId), `${guildId}:leveling:users:`];
    const userIds = new Set();

    for (const prefix of prefixes) {
        let keys = await client.db.list(prefix).catch(() => []);
        if (!Array.isArray(keys)) {
            keys = typeof keys === 'object' && keys !== null ? Object.keys(keys) : [];
        }

        for (const key of keys) {
            if (!key.startsWith(prefix)) continue;
            const userId = key.slice(prefix.length);
            if (/^\d{17,19}$/.test(userId)) userIds.add(userId);
        }
    }

    return [...userIds];
}

async function tryAwardRole(member, roleId, level) {
    const role = member.guild.roles.cache.get(roleId) || (await member.guild.roles.fetch(roleId).catch(() => null));
    if (!role || member.roles.cache.has(roleId)) return false;

    await member.roles.add(role, `Level ${level} reward (startup sync)`);
    return true;
}

/**
 * Sync bot.js level roles with levels for every member:
 * 1. Someone who already has a level role (e.g. "Ram (LVL 10)" from Arcane) but a lower
 *    bot level is raised to that level, so nobody loses progress.
 * 2. Then each member gets exactly the reward role for their level (old ones removed).
 */
async function syncConfigLevelRoles(client, guild, summary) {
    const rewards = (botConfig.leveling?.roleRewards?.rewards || [])
        .map((r) => ({ level: r.level, role: resolveRole(guild, r.role) }))
        .filter((r) => r.role);
    if (rewards.length === 0) {
        logger.warn(`No bot.js level roles found in guild ${guild.id} (check the role names in src/config/bot.js)`);
        return;
    }

    const members = await guild.members.fetch().catch(() => null);
    if (!members) return;

    for (const member of members.values()) {
        if (member.user.bot) continue;
        try {
            const data = await getUserLevelData(client, guild.id, member.id);
            const heldLevel = Math.max(
                0,
                ...rewards.filter((r) => member.roles.cache.has(r.role.id)).map((r) => r.level),
            );

            if (heldLevel > data.level) {
                data.level = heldLevel;
                data.xp = 0;
                data.totalXp = calculateTotalXp(heldLevel, 0);
                await saveUserLevelData(client, guild.id, member.id, data);
                summary.levelsRaised += 1;
            }

            if (data.level > 0 || heldLevel > 0) {
                const added = await syncLevelRoles(member, data.level);
                if (added) summary.rolesReAwarded += 1;
            }
        } catch (error) {
            summary.errors += 1;
            logger.warn(`Level role sync failed for ${member.id} in guild ${guild.id}:`, error.message);
        }
    }
}

export async function reconcileLevelRoles(client, guildId = null) {
    const summary = {
        scannedGuilds: 0,
        prunedRewardEntries: 0,
        rolesReAwarded: 0,
        errors: 0,
        levelsRaised: 0,
    };

    const guilds = guildId
        ? [client.guilds.cache.get(guildId)].filter(Boolean)
        : [...client.guilds.cache.values()];

    for (const guild of guilds) {
        summary.scannedGuilds += 1;

        try {
            const cfg = await getLevelingConfig(client, guild.id);
            if (cfg.enabled === false) continue;

            await syncConfigLevelRoles(client, guild, summary);

            const rewards = { ...(cfg.roleRewards || {}) };
            if (Object.keys(rewards).length === 0) continue;

            let configChanged = false;

            for (const [level, roleId] of Object.entries(rewards)) {
                const role =
                    guild.roles.cache.get(roleId) || (await guild.roles.fetch(roleId).catch(() => null));
                if (!role) {
                    delete rewards[level];
                    configChanged = true;
                    summary.prunedRewardEntries += 1;
                    logger.warn(
                        `Removed missing level ${level} reward role ${roleId} from config in guild ${guild.id}`,
                    );
                }
            }

            if (configChanged) {
                cfg.roleRewards = rewards;
                await saveLevelingConfig(client, guild.id, cfg);
            }

            if (Object.keys(rewards).length === 0) continue;

            const userIds = await listLevelUserIds(client, guild.id);

            for (const userId of userIds) {
                const levelData = await getUserLevelData(client, guild.id, userId);
                const member = await guild.members.fetch(userId).catch(() => null);
                if (!member) continue;

                for (const [levelStr, roleId] of Object.entries(rewards)) {
                    const requiredLevel = Number(levelStr);
                    if (!Number.isFinite(requiredLevel) || levelData.level < requiredLevel) continue;

                    try {
                        const awarded = await tryAwardRole(member, roleId, requiredLevel);
                        if (awarded) summary.rolesReAwarded += 1;
                    } catch (awardError) {
                        summary.errors += 1;
                        logger.warn(
                            `Could not re-award level ${requiredLevel} role to ${userId} in guild ${guild.id}:`,
                            awardError.message,
                        );
                    }
                }
            }
        } catch (error) {
            summary.errors += 1;
            logger.warn(`Level role sync failed for guild ${guild.id}:`, error.message);
        }
    }

    return summary;
}
