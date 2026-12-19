import { logger } from '../utils/logger.js';

export const botConfig = {
  // =========================
  // BOT PRESENCE (what users see under the bot name)
  // =========================
  // `status` options:
  // - "online"    = green dot
  // - "idle"      = yellow moon
  // - "dnd"       = red do-not-disturb
  // - "invisible" = appears offline
  presence: {
    // Current online state shown on Discord.
    status: "online",

    // Activity lines shown under the bot name.
    // `type` number mapping from Discord:
    // 0 = Playing
    // 1 = Streaming
    // 2 = Listening
    // 3 = Watching
    // 4 = Custom
    // 5 = Competing
    activities: [
      {
        name: "Code Valecky", // required by Discord API, not shown in the client
        state: "CODE : VALECKY",     // this is what people actually see
        type: 4,               // Custom (was 0 = "Playing Code Valecky")
      },
    ],
  },

  // =========================
  // COMMAND BEHAVIOR
  // =========================
  commands: {
    // Bot owner user IDs (comma-separated in OWNER_IDS env var).
    // Owners can access owner/admin-level bot commands.
    owners: process.env.OWNER_IDS?.split(",").map((id) => id.trim()).filter(Boolean) || [],

    // Default wait time between command uses (in seconds).
    defaultCooldown: 3,

    // If true, old commands are removed before re-registering.
    deleteCommands: false,

    // Optional server ID retained for tutorial compatibility; not used for command registration.
    testGuildId: process.env.TEST_GUILD_ID,

    // When true (or MAINTENANCE_MODE=true), only bot owners can run commands.
    maintenanceMode: process.env.MAINTENANCE_MODE === "true",

    // Command prefix for text-based commands (e.g., "!" for "!ping").
    // Supports both slash commands and prefix commands.
    prefix: process.env.PREFIX || "!",

    // Single commands removed from the bot (not registered on Discord, hidden from /help).
    // Remove a name from this list to bring the command back.
    disabled: [
      // Tools
      "baseconvert", "calculate", "generatepassword", "hexcolor",
      "randomuser", "shorten", "time", "unixtime",
      // Utility
      "weather", "firstmsg", "todo",
      // Info (only /help and /commands kept)
      "ping", "stats", "uptime", "support",
      "serverinfo", "userinfo", "avatar", "report", "wipedata",
    ],

    // Who can see/use each command in the / menu.
    //   "everyone" | "staff" (Manage Messages) | "mod" (Moderate Members)
    //   "admin" (Manage Server) | "owner" (Administrator)
    // Commands not listed keep their built-in permission
    // (moderation = mod perms, setup commands = Manage Server).
    // Server admins can still fine-tune this in Server Settings → Integrations → your bot.
    permissions: {
      // Members
      help: "everyone",
      rank: "everyone",
      leaderboard: "everyone",
      apply: "everyone",
      birthday: "everyone",
      verify: "everyone",

      // Staff only
      claim: "staff",
      close: "staff",
      priority: "staff",
      poll: "staff",
      countdown: "staff",
      embedbuilder: "staff",
      say: "staff",
      dm: "mod",

      // Admins only
      commands: "admin",
      verification: "admin",
      massban: "owner",
      masskick: "owner",
    },
  },

  // =========================
  // APPLICATIONS SYSTEM
  // =========================
  applications: {
    // Default questions shown when someone fills out an application.
    defaultQuestions: [
      { question: "What is your name?", required: true },
      { question: "How old are you?", required: true },
      { question: "Why do you want to join?", required: true },
    ],

    // Embed colors by application status.
    statusColors: {
      pending: "#FFA500",
      approved: "#00FF00",
      denied: "#FF0000",
    },

    // How long users must wait before submitting another application (hours).
    applicationCooldown: 24,

    // Auto-delete denied applications after this many days.
    deleteDeniedAfter: 7,

    // Auto-delete approved applications after this many days.
    deleteApprovedAfter: 30,

    // Role IDs allowed to manage applications.
    managerRoles: [], // Will be populated from environment or database
  },

  // =========================
  // EMBED COLORS & BRANDING
  // =========================
  // IMPORTANT: This is the SINGLE SOURCE OF TRUTH for all bot colors
  embeds: {
    colors: {
      // Main brand colors.
      primary: "#271737", // was "#2717371" (7 digits = invalid hex)
      secondary: "#FFFFFF",

      // Standard status colors for success/error/warning/info messages.
      success: "#57F287",
      error: "#ED4245",
      warning: "#FEE75C",
      info: "#3498DB",

      // Neutral utility colors.
      light: "#FFFFFF",
      dark: "#202225",
      gray: "#99AAB5",

      // Discord-style palette shortcuts.
      blurple: "#5865F2",
      green: "#57F287",
      yellow: "#FEE75C",
      fuchsia: "#EB459E",
      red: "#ED4245",
      black: "#000000",

      // Feature-specific colors.
      giveaway: {
        active: "#57F287",
        ended: "#ED4245",
      },
      ticket: {
        open: "#57F287",
        claimed: "#FAA61A",
        closed: "#ED4245",
        pending: "#99AAB5",
      },
      economy: "#F1C40F",
      birthday: "#E91E63",
      moderation: "#9B59B6",

      // Ticket priority color mapping.
      priority: {
        none: "#95A5A6",
        low: "#3498db",
        medium: "#2ecc71",
        high: "#f1c40f",
        urgent: "#e74c3c",
      },
    },
    footer: {
      // Default footer text used in bot embeds.
      text: "Titan Bot",
      // Footer icon URL (null = no icon).
      icon: null,
    },
    // Default thumbnail URL for embeds (null = no thumbnail).
    thumbnail: null,
    author: {
      // Optional default embed author block.
      name: null,
      icon: null,
      url: null,
    },
  },

  // =========================
  // ECONOMY SETTINGS
  // =========================
  economy: {
    currency: {
      // Currency display name.
      name: "coins",
      // Plural display name.
      namePlural: "coins",
      // Currency symbol shown in balances.
      symbol: "$",
    },

    // Starting balance for new users.
    startingBalance: 0,

    // Maximum bank amount before upgrades (if upgrades are used).
    baseBankCapacity: 100000,

    // Daily reward amount.
    dailyAmount: 100,

    // Work command random payout range.
    workMin: 10,
    workMax: 100,

    // Beg command random payout range.
    begMin: 5,
    begMax: 50,

    // Command cooldowns (milliseconds).
    cooldowns: {
      daily: 24 * 60 * 60 * 1000,
      work: 60 * 60 * 1000,
      crime: 2 * 60 * 60 * 1000,
      rob: 4 * 60 * 60 * 1000,
    },

    // Chance to succeed when robbing (0.4 = 40%).
    robSuccessRate: 0.4,

    // Jail time after failed rob (milliseconds).
    // 3600000 = 1 hour.
    robFailJailTime: 3600000,
  },

  // =========================
  // LEVELING (mirrors Arcane dashboard)
  // =========================
  leveling: {
    // XP needed per level. maxLevel null = unlimited.
    // "steps"     = base + step·L XP per level (each level a bit longer than the last).
    //               base 363 / step 11 ≈ 70 messages to level 5, 150 to 10, 340 to 20, 840 to 40.
    // "quadratic" = 5·L² + 50·L + 100 (× multiplier), "linear", "exponential" also available.
    // multiplier scales any curve: 2 = twice as many messages.
    formula: {
      curve: "steps",
      base: 150,
      step: 22,,
      multiplier: 1,
      maxLevel: null,
    },

    // XP per message. mode: "random" (min–max per message) | "per_word".
    messageXp: {
      enabled: true,
      mode: "random",
      min: 15,
      max: 40,
      cooldown: 60, // seconds
    },

    // XP for time in voice channels (off, like Arcane).
    voiceXp: {
      enabled: false,
      min: 15,
      max: 40,
      cooldown: 180,      // seconds
      minimumMembers: 15, // members needed in the channel to earn
      antiAfk: true,
    },

    // XP for reactions. awards: "giving" | "receiving" | "both".
    reactionXp: {
      enabled: true,
      awards: "both",
      min: 25,
      max: 25,
      cooldown: 300, // seconds
    },

    // Level-up announcement.
    // Tags: {user.mention} {user.name} {user.level} {user.xp}
    // {earned:...} is only shown when a role reward is earned; {name}/{mention} = the role.
    levelUp: {
      enabled: true,
      channel: "🎚️┃levels", // channel name or ID (ID is safest); null = same channel as the message
      message: "{earned:{user.mention} you are now level {user.level}. You earned the {name} role!}",
      // Post the "Level-up!" image card.
      includeImage: true,
      // Card background image URL. null = use the bot's banner (then the server banner).
      backgroundImage: null,
    },

    // Roles given at levels. `role` = role name or role ID.
    // stackRewards false = remove the previous reward role when a new one is earned.
    roleRewards: {
      stackRewards: false,
      maxRewards: 15,
      rewards: [
        { level: 5, role: "Rem (LVL 5)" },
        { level: 10, role: "Ram (LVL 10)" },
        { level: 15, role: "Emilia (LVL 15)" },
        { level: 20, role: "Beatrice (LVL 20)" },
        { level: 25, role: "Meili (LVL 25)" },
        { level: 30, role: "Shaula (LVL 30)" },
        { level: 35, role: "Echidna (LVL 35)" },
        { level: 40, role: "Subaru (LVL 40)" },
        { level: 50, role: "Reinhard (LVL 50)" },
        { level: 60, role: "Satella (LVL 60)" },
      ],
    },

    // Role given to #1 on the leaderboard (null = none). Refreshed daily.
    firstPlaceRole: null,

    // XP boosters. stack false = only the highest boost applies.
    boosters: {
      stack: true,
      voteReward: true,
      effort: {
        enabled: true,
        minWords: 30,      // message with at least this many words…
        minImages: 3,      // …or this many images
        boostPercent: 10,
      },
      roles: [
        { role: "Server Booster", percent: 30 },
      ],
      channels: [
        // { channel: "channel-name-or-id", percent: 10 },
      ],
    },

    leaderboard: {
      vanity: null,
      // Reset level & XP when a member leaves.
      autoResetOnLeave: false,
    },

    // Where XP can / can't be earned.
    restrictions: {
      // mode "blacklist" = no XP in listed channels; "whitelist" = XP only in listed channels.
      channelMode: "blacklist",
      channels: [],
      noXpRoles: [],
      threads: true,
      forums: true,
      textInVoice: true,
      slashCommands: false,
    },
  },

  // =========================
  // AUTOROLES (mirrors Carl-bot)
  // =========================
  autoroles: {
    // Roles given to every new member. Role name or ID.
    roles: ["Trader"],

    // Sticky roles: give members their old roles back when they rejoin.
    stickyRoles: {
      enabled: false,
      // Roles never given back on rejoin.
      blacklist: [],
    },
  },

  // =========================
  // SHOP SETTINGS
  // =========================
  // Add shop defaults here when needed.
  shop: {

  },

  // =========================
  // TICKET SYSTEM
  // =========================
  tickets: {
    // Category ID where new tickets are created (null = no forced category).
    defaultCategory: null,

    // Role IDs allowed to manage/support tickets.
    supportRoles: [],

    // Priority options users/staff can assign.
    priorities: {
      none: {
        emoji: "⚪",
        color: "#95A5A6",
        label: "None",
      },
      low: {
        emoji: "🟢",
        color: "#2ECC71",
        label: "Low",
      },
      medium: {
        emoji: "🟡",
        color: "#F1C40F",
        label: "Medium",
      },
      high: {
        emoji: "🔴",
        color: "#E74C3C",
        label: "High",
      },
      urgent: {
        emoji: "🚨",
        color: "#E91E63",
        label: "Urgent",
      },
    },

    // Default priority for new tickets.
    defaultPriority: "none",

    // Category ID where closed tickets are archived.
    archiveCategory: null,

    // Channel ID where ticket logs are sent.
    logChannel: null,

    // Look of the ticket panel (like Ticket Tool).
    panel: {
      title: "Ticket Opener",
      message: "To create a ticket use the Create ticket button",
      buttonLabel: "Create ticket",
      buttonEmoji: "📩",
      buttonStyle: "grey", // "grey" | "blurple" | "green" | "red"
      color: "#57F287",    // green bar on the left
      // Footer text. undefined = "<bot name> - Ticketing without clutter", null = no footer.
      footer: undefined,
    },
  },

  // =========================
  // GIVEAWAY SETTINGS
  // =========================
  giveaways: {
    // Default giveaway duration in milliseconds.
    // 86400000 = 24 hours.
    defaultDuration: 86400000,

    // Allowed winner count range.
    minimumWinners: 1,
    maximumWinners: 10,

    // Allowed giveaway duration range in milliseconds.
    // 300000 = 5 minutes.
    minimumDuration: 300000,
    // 2592000000 = 30 days.
    maximumDuration: 2592000000,

    // Role IDs allowed to host giveaways.
    allowedRoles: [],

    // Role IDs that bypass giveaway restrictions.
    bypassRoles: [],

    // Look of the giveaway message (like GiveawayBot).
    style: {
      color: "#5865F2",      // left bar while running
      endedColor: "#2B2D31", // left bar once ended
      joinEmoji: "🎉",
    },
  },

  // =========================
  // BIRTHDAY SETTINGS
  // =========================
  birthday: {
    // Role ID given to users on their birthday.
    defaultRole: null,

    // Channel ID where birthday announcements are posted.
    announcementChannel: null,

    // Timezone used to calculate birthday dates.
    timezone: "UTC",
  },

  // =========================
  // VERIFICATION SETTINGS
  // =========================
  verification: {
    // Message shown when posting the verification panel.
    defaultMessage: "Click the button below to verify yourself and gain access to the server!",

    // Text on the verification button.
    defaultButtonText: "Verify",

    // Automatic verification behavior.
    autoVerify: {
      // How automatic verification decides who is auto-approved:
      // - "none"        = everyone is auto-verified immediately
      // - "account_age" = account must be older than set days
      // - "server_size" = auto-verify everyone only in smaller servers
      defaultCriteria: "none",

      // Days used when `defaultCriteria` is `account_age`.
      defaultAccountAgeDays: 7,

      // Member count threshold used when `defaultCriteria` is `server_size`.
      // Example: 1000 means auto-verify if server has fewer than 1000 members.
      serverSizeThreshold: 1000,

      // Allowed safety limits for account-age requirements.
      // 1 = minimum day, 365 = maximum days.
      minAccountAge: 1,
      maxAccountAge: 365,

      // If true, user receives a DM after verification.
      sendDMNotification: true,

      // Human-readable descriptions for each criteria mode.
      criteria: {
        account_age: "Account must be older than specified days",
        server_size: "All users if server has less than 1000 members",
        none: "All users immediately"
      }
    },

    // Minimum time between verification attempts (milliseconds).
    // 5000 = 5 seconds.
    verificationCooldown: 5000,

    // Maximum failed attempts allowed inside the time window below.
    maxVerificationAttempts: 3,

    // Time window for counting attempts (milliseconds).
    // 60000 = 1 minute.
    attemptWindow: 60000,

    // In-memory safety limits (helps avoid unbounded memory growth).
    maxCooldownEntries: 10000,
    maxAttemptEntries: 10000,
    // Cleanup frequency for cooldown/attempt maps (milliseconds).
    // 300000 = 5 minutes.
    cooldownCleanupInterval: 300000,
    // Maximum metadata payload size for audit entries (bytes).
    maxAuditMetadataBytes: 4096,
    // Maximum number of audit entries kept in memory.
    maxInMemoryAuditEntries: 1000,
    // If true, log every verification action.
    logAllVerifications: true,
    // If true, preserve verification audit history.
    keepAuditTrail: true,
  },

  // =========================
  // WELCOME / GOODBYE MESSAGES
  // =========================
  welcome: {
    // Welcome template posted when a user joins.
    // Placeholders: {user}, {server}, {memberCount}
    defaultWelcomeMessage:
      "Welcome {user} to {server}! We now have {memberCount} members!",
    // Goodbye template posted when a user leaves.
    // Placeholders: {user}, {memberCount}
    defaultGoodbyeMessage:
      "{user} has left the server. We now have {memberCount} members.",
    // Channel ID for welcome messages.
    defaultWelcomeChannel: null,
    // Channel ID for goodbye messages.
    defaultGoodbyeChannel: null,
  },

  // =========================
  // COUNTER CHANNELS
  // =========================
  counters: {
    defaults: {
      // Default naming/description templates for counter entries.
      name: "{name} Counter",
      description: "Server {name} counter",
      // Channel type used for counters (typically "voice").
      type: "voice",
      // Channel name format. `{count}` is replaced automatically.
      channelName: "{name}-{count}",
    },
    permissions: {
      // Default denied permissions for the counter channel.
      deny: ["VIEW_CHANNEL"],
      // Default allowed permissions for the counter channel.
      allow: ["VIEW_CHANNEL", "CONNECT", "SPEAK"],
    },
    messages: {
      // Default response messages for counter actions.
      created: "✅ Created counter **{name}**",
      deleted: "🗑️ Deleted counter **{name}**",
      updated: "🔄 Updated counter **{name}**",
    },
    types: {
      // Built-in counter types and how each count is calculated.
      members: {
        name: "👥 Members",
        description: "Total members in the server",
        getCount: (guild) => guild.memberCount.toString(),
      },
      bots: {
        name: "🤖 Bots",
        description: "Total bot accounts in the server",
        getCount: (guild) =>
          guild.members.cache.filter((m) => m.user.bot).size.toString(),
      },
      members_only: {
        name: "👤 Humans",
        description: "Total human members (non-bots)",
        getCount: (guild) =>
          guild.members.cache.filter((m) => !m.user.bot).size.toString(),
      },
    },
  },

  // =========================
  // GENERIC BOT MESSAGES
  // =========================
  messages: {
    noPermission: "You do not have permission to use this command.",
    cooldownActive: "Please wait {time} before using this command again.",
    errorOccurred: "An error occurred while executing this command.",
    missingPermissions:
      "I am missing required permissions to perform this action.",
    commandDisabled: "This command has been disabled.",
    maintenanceMode: "The bot is currently in maintenance mode.",
  },

  // =========================
  // FEATURE TOGGLES
  // =========================
  // Set any feature to `false` to disable it globally.
  features: {
    // Core systems.
    economy: false, // cash: balance, daily, work, gamble, rob, shop…
    leveling: true,
    moderation: true,
    logging: true,
    welcome: true,
    autoroles: true,

    // Community engagement systems.
    tickets: true,
    giveaways: true,
    birthday: true,
    counter: true,

    // Security and self-service systems.
    verification: true,
    reactionRoles: true,
    joinToCreate: true,

    // Utility/quality-of-life modules.
    voice: true,
    search: false, // Google/web search
    tools: true,
    utility: true,
    community: true,
    fun: false,    // count, fight, flip, roll
    music: false,
  },
};

export function validateConfig(config) {
  const errors = [];

  if (process.env.NODE_ENV !== 'production') {
    logger.debug('Environment variables check:');
    logger.debug('DISCORD_TOKEN exists:', !!process.env.DISCORD_TOKEN);
    logger.debug('TOKEN exists:', !!process.env.TOKEN);
    logger.debug('CLIENT_ID exists:', !!process.env.CLIENT_ID);
    logger.debug('GUILD_ID exists:', !!process.env.GUILD_ID);
    logger.debug('POSTGRES_HOST exists:', !!process.env.POSTGRES_HOST);
    logger.debug('NODE_ENV:', process.env.NODE_ENV);
  }

  if (!process.env.DISCORD_TOKEN && !process.env.TOKEN) {
    errors.push("Bot token is required (DISCORD_TOKEN or TOKEN environment variable)");
  }

  if (!process.env.CLIENT_ID) {
    errors.push("Client ID is required (CLIENT_ID environment variable)");
  }

  if (process.env.NODE_ENV === 'production') {
    // A full connection URL (DATABASE_URL / POSTGRES_URL) satisfies all Postgres
    // requirements, matching how src/config/database/postgres.js resolves the pool config.
    const hasConnectionUrl = Boolean(process.env.POSTGRES_URL || process.env.DATABASE_URL);

    if (!hasConnectionUrl) {
      if (!process.env.POSTGRES_HOST) {
        errors.push("PostgreSQL connection is required in production (set DATABASE_URL/POSTGRES_URL, or POSTGRES_HOST)");
      }
      if (!process.env.POSTGRES_USER) {
        errors.push("PostgreSQL user is required in production (set DATABASE_URL/POSTGRES_URL, or POSTGRES_USER)");
      }
      if (!process.env.POSTGRES_PASSWORD) {
        errors.push("PostgreSQL password is required in production (set DATABASE_URL/POSTGRES_URL, or POSTGRES_PASSWORD)");
      }
    }
  }

  return errors;
}

const configErrors = validateConfig(botConfig);
if (configErrors.length > 0) {
  logger.error("Bot configuration errors:", configErrors.join("\n"));
  if (process.env.NODE_ENV === "production") {
    process.exit(1);
  }
}

export const BotConfig = botConfig;

const COMMAND_CATEGORY_FEATURE_MAP = {
  birthday: "birthday",
  community: "community",
  economy: "economy",
  fun: "fun",
  giveaway: "giveaways",
  jointocreate: "joinToCreate",
  leveling: "leveling",
  logging: "logging",
  moderation: "moderation",
  music: "music",
  reaction_roles: "reactionRoles",
  search: "search",
  serverstats: "counter",
  ticket: "tickets",
  tools: "tools",
  utility: "utility",
  verification: "verification",
  welcome: "welcome",
};

function normalizeCategoryKey(category) {
  return String(category || "").trim().toLowerCase().replace(/\s+/g, "_");
}

export function getCommandPrefix() {
  return botConfig.commands?.prefix ?? "!";
}

export function getBotOwners() {
  return (botConfig.commands?.owners ?? [])
    .map((id) => String(id).trim())
    .filter(Boolean);
}

export function isBotOwner(userId) {
  if (!userId) {
    return false;
  }

  return getBotOwners().includes(String(userId));
}

export function isMaintenanceMode() {
  return botConfig.commands?.maintenanceMode === true;
}

export function getBotMessage(key, replacements = {}) {
  let message = botConfig.messages?.[key] || key;

  for (const [placeholder, value] of Object.entries(replacements)) {
    message = message.replace(new RegExp(`\\{${placeholder}\\}`, "g"), String(value));
  }

  return message;
}

export function isFeatureEnabled(featureKey) {
  if (!featureKey) {
    return true;
  }

  return botConfig.features?.[featureKey] !== false;
}

// Is this command switched on? (its category feature is on AND it isn't in commands.disabled)
export function isCommandAvailable(commandName, category) {
  if (!isCommandCategoryEnabled(category)) return false;
  const disabled = (botConfig.commands?.disabled ?? []).map((n) => String(n).toLowerCase());
  return !disabled.includes(String(commandName).toLowerCase());
}

export function isCommandCategoryEnabled(category) {
  const normalized = normalizeCategoryKey(category);

  if (!normalized || normalized === "core") {
    return true;
  }

  const featureKey = COMMAND_CATEGORY_FEATURE_MAP[normalized];
  if (!featureKey) {
    return true;
  }

  return isFeatureEnabled(featureKey);
}

export function getApplicationStatusColor(status) {
  const colors = botConfig.applications?.statusColors || {};
  const hex = colors[status];
  return hex ? getColor(hex) : getColor(status === "approved" ? "success" : status === "denied" ? "error" : "warning");
}

export function getDefaultApplicationQuestions() {
  return (botConfig.applications?.defaultQuestions || []).map((entry) =>
    typeof entry === "string" ? entry : entry.question,
  ).filter(Boolean);
}

export function getColor(path, fallback = "#99AAB5") {
  
  if (typeof path === "number") return path;
  if (typeof path === "string" && path.startsWith("#")) {
    
    return parseInt(path.replace("#", ""), 16);
  }
  const result = path
    .split(".")
    .reduce(
      (obj, key) => (obj && obj[key] !== undefined ? obj[key] : fallback),
      botConfig.embeds.colors,
    );
  
  if (typeof result === "string" && result.startsWith("#")) {
    return parseInt(result.replace("#", ""), 16);
  }
  return result;
}

// =========================
// LEVELING / AUTOROLE HELPERS
// =========================

// Find a role by ID or by name (case-insensitive).
export function resolveRole(guild, nameOrId) {
  if (!guild || !nameOrId) return null;
  const key = String(nameOrId);
  return (
    guild.roles.cache.get(key) ||
    guild.roles.cache.find((r) => r.name.toLowerCase() === key.toLowerCase()) ||
    null
  );
}

// Find a channel by ID or by name (ignores emoji/prefixes like "📗 | levels").
export function resolveChannel(guild, nameOrId) {
  if (!guild || !nameOrId) return null;
  const raw = String(nameOrId).trim().replace(/^<#(\d+)>$/, "$1").replace(/^#/, "");
  const key = raw.toLowerCase();
  return (
    guild.channels.cache.get(raw) ||
    guild.channels.cache.find((c) => c.name.toLowerCase() === key) ||
    guild.channels.cache.find((c) => c.name.toLowerCase().endsWith(key)) ||
    null
  );
}

// Total XP needed to go from `level` to `level + 1`.
export function getXpForLevel(level) {
  const { curve, multiplier = 1, base = 363, step = 11 } = botConfig.leveling.formula;
  if (curve === "steps") {
    return Math.floor((base + step * level) * multiplier);
  }
  if (curve === "quadratic") {
    return Math.floor((5 * level * level + 50 * level + 100) * multiplier);
  }
  if (curve === "exponential") {
    return Math.floor(100 * multiplier * Math.pow(1.5, level));
  }
  return Math.floor(100 * multiplier * (level + 1)); // linear
}

// Total XP from level 0 to reach `level`.
export function getTotalXpForLevel(level) {
  let total = 0;
  for (let l = 0; l < level; l++) total += getXpForLevel(l);
  return total;
}

// Level for a given total XP.
export function getLevelFromXp(totalXp) {
  const max = botConfig.leveling.formula.maxLevel ?? Infinity;
  let level = 0;
  let xp = totalXp;
  while (level < max && xp >= getXpForLevel(level)) {
    xp -= getXpForLevel(level);
    level++;
  }
  return level;
}

// Make a member's reward roles match their level.
// - stackRewards false: keeps ONLY the highest reward role they qualify for.
// - stackRewards true:  gives every reward role at or below their level.
// - onlyAdd true: never removes roles (safe for members who earned roles elsewhere, e.g. Arcane).
// Returns the newly added role (for the level-up message) or null.
export async function syncLevelRoles(member, level, { onlyAdd = false } = {}) {
  const { stackRewards, rewards } = botConfig.leveling.roleRewards;
  const guild = member.guild;

  const all = rewards
    .map((r) => ({ level: r.level, role: resolveRole(guild, r.role) }))
    .filter((r) => r.role)
    .sort((a, b) => a.level - b.level);

  const earned = all.filter((r) => r.level <= level);
  const keep = stackRewards ? earned : earned.slice(-1);
  const keepIds = new Set(keep.map((r) => r.role.id));

  const toAdd = keep.filter((r) => !member.roles.cache.has(r.role.id)).map((r) => r.role);
  const toRemove = onlyAdd
    ? []
    : all
        .filter((r) => !keepIds.has(r.role.id) && member.roles.cache.has(r.role.id))
        .map((r) => r.role);

  try {
    if (toRemove.length) await member.roles.remove(toRemove, "Level role sync");
    if (toAdd.length) await member.roles.add(toAdd, "Level role sync");
  } catch (err) {
    logger.error(`Level role sync failed for ${member.user?.tag ?? member.id}:`, err);
  }

  return toAdd.length ? toAdd[toAdd.length - 1] : null;
}

// Sync every member in the server. `getLevel(userId)` = your DB lookup, returns a number.
export async function syncAllLevelRoles(guild, getLevel, { onlyAdd = false } = {}) {
  const members = await guild.members.fetch();
  let count = 0;
  for (const member of members.values()) {
    if (member.user.bot) continue;
    const level = (await getLevel(member.id)) ?? 0;
    await syncLevelRoles(member, level, { onlyAdd });
    count++;
  }
  return count;
}

// Random XP for one message (or per-word if mode = "per_word").
export function rollMessageXp(content = "") {
  const { mode, min, max } = botConfig.leveling.messageXp;
  if (mode === "per_word") {
    return content.trim().split(/\s+/).filter(Boolean).length * min;
  }
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Total boost percentage for a member in a channel for a given message.
export function getXpBoostPercent(member, channel, message) {
  const b = botConfig.leveling.boosters;
  const boosts = [];

  for (const { role, percent } of b.roles) {
    const r = resolveRole(member.guild, role);
    if (r && member.roles.cache.has(r.id)) boosts.push(percent);
  }
  for (const { channel: ch, percent } of b.channels) {
    const c = resolveChannel(member.guild, ch);
    if (c && channel && c.id === channel.id) boosts.push(percent);
  }
  if (b.effort.enabled && message) {
    const words = (message.content || "").trim().split(/\s+/).filter(Boolean).length;
    const images = [...message.attachments.values()].filter((a) =>
      a.contentType?.startsWith("image/"),
    ).length;
    if (words >= b.effort.minWords || images >= b.effort.minImages) {
      boosts.push(b.effort.boostPercent);
    }
  }

  if (!boosts.length) return 0;
  return b.stack ? boosts.reduce((a, c) => a + c, 0) : Math.max(...boosts);
}

// Can this member earn XP in this channel?
export function canEarnXp(member, channel, { isSlashCommand = false } = {}) {
  const r = botConfig.leveling.restrictions;
  if (isSlashCommand && !r.slashCommands) return false;

  if (channel?.isThread?.()) {
    const parent = channel.parent;
    if (parent?.type === 15 /* GuildForum */) {
      if (!r.forums) return false;
    } else if (!r.threads) return false;
  }
  if (channel?.type === 2 /* GuildVoice */ && !r.textInVoice) return false;

  const listed = r.channels.some((c) => resolveChannel(member.guild, c)?.id === channel?.id);
  if (r.channelMode === "blacklist" && listed) return false;
  if (r.channelMode === "whitelist" && !listed) return false;

  for (const role of r.noXpRoles) {
    const found = resolveRole(member.guild, role);
    if (found && member.roles.cache.has(found.id)) return false;
  }
  return true;
}

// Role reward for exactly this level (or null).
export function getRoleRewardForLevel(level) {
  return botConfig.leveling.roleRewards.rewards.find((r) => r.level === level) || null;
}

// Build the level-up text with Arcane-style tags. Returns "" if nothing to send.
export function formatLevelUpMessage(member, level, xp, earnedRole = null) {
  let text = botConfig.leveling.levelUp.message;

  // {earned:...} block: keep its inside only if a role was earned.
  text = text.replace(/\{earned:((?:[^{}]|\{[^{}]*\})*)\}/g, (_, inner) =>
    earnedRole ? inner : "",
  );

  return text
    .replace(/\{user\.mention\}/g, `<@${member.id}>`)
    .replace(/\{user\.name\}/g, member.displayName)
    .replace(/\{user\.level\}/g, String(level))
    .replace(/\{user\.xp\}/g, String(xp))
    .replace(/\{name\}/g, earnedRole?.name ?? "")
    .replace(/\{mention\}/g, earnedRole ? `<@&${earnedRole.id}>` : "")
    .trim();
}

// Give autoroles to a new member (call from guildMemberAdd).
export async function applyAutoroles(member) {
  if (!isFeatureEnabled("autoroles")) return;
  const roles = botConfig.autoroles.roles
    .map((r) => resolveRole(member.guild, r))
    .filter(Boolean);
  if (roles.length) {
    await member.roles.add(roles, "Autorole").catch((err) =>
      logger.error("Autorole failed:", err),
    );
  }
}

export function getRandomColor() {
  const colors = Object.values(botConfig.embeds.colors).flatMap((color) =>
    typeof color === "string" ? color : Object.values(color),
  );
  return colors[Math.floor(Math.random() * colors.length)];
}

export default botConfig;
