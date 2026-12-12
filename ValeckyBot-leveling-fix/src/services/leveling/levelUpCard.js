// levelUpCard.js — Arcane-style "Level-up!" image with the bot's banner as background.

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas';
import { AttachmentBuilder } from 'discord.js';
import { logger } from '../../utils/logger.js';
import { botConfig } from '../../config/bot.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FONT_PATH = path.resolve(__dirname, '../../../assets/fonts/Poppins-Bold.ttf');
const FONT = 'PoppinsBold';

try {
  GlobalFonts.registerFromPath(FONT_PATH, FONT);
} catch (error) {
  logger.warn('Level-up card: could not load font, using system font.', error.message);
}

const WIDTH = 900;
const HEIGHT = 260;
const BANNER_CACHE_MS = 60 * 60 * 1000;

let bannerCache = { url: null, image: null, fetchedAt: 0 };

async function fetchImage(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return loadImage(Buffer.from(await res.arrayBuffer()));
}

// Background: bot.js backgroundImage → bot's own banner → server banner → none (gradient).
async function getBackground(client, guild) {
  const custom = botConfig.leveling?.levelUp?.backgroundImage;
  let url = custom || null;

  if (!url) {
    try {
      const fresh = Date.now() - bannerCache.fetchedAt < BANNER_CACHE_MS;
      if (!fresh) {
        const botUser = await client.user.fetch(true);
        bannerCache = {
          url: botUser.bannerURL({ extension: 'png', size: 1024 }) || null,
          image: null,
          fetchedAt: Date.now(),
        };
      }
      url = bannerCache.url;
    } catch (error) {
      logger.debug('Level-up card: could not fetch bot banner:', error.message);
    }
  }

  if (!url) url = guild.bannerURL({ extension: 'png', size: 1024 }) || null;
  if (!url) return null;

  if (url === bannerCache.url && bannerCache.image) return bannerCache.image;
  try {
    const image = await fetchImage(url);
    if (url === bannerCache.url) bannerCache.image = image;
    return image;
  } catch (error) {
    logger.debug('Level-up card: could not load background:', error.message);
    return null;
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Draw `img` covering the whole area (like CSS background-size: cover).
function drawCover(ctx, img, w, h) {
  const scale = Math.max(w / img.width, h / img.height);
  const dw = img.width * scale;
  const dh = img.height * scale;
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
}

function hex(color, fallback) {
  return typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color) ? color : fallback;
}

/**
 * Build the level-up image.
 * @returns {Promise<AttachmentBuilder|null>}
 */
export async function createLevelUpCard(client, guild, member, oldLevel, newLevel, earnedRole = null) {
  try {
    const canvas = createCanvas(WIDTH, HEIGHT);
    const ctx = canvas.getContext('2d');
    const accent = hex(
      earnedRole?.hexColor && earnedRole.hexColor !== '#000000' ? earnedRole.hexColor : null,
      '#5865F2',
    );

    // Card shape
    roundRect(ctx, 0, 0, WIDTH, HEIGHT, 28);
    ctx.save();
    ctx.clip();

    // Background
    const background = await getBackground(client, guild);
    if (background) {
      drawCover(ctx, background, WIDTH, HEIGHT);
      ctx.fillStyle = 'rgba(10, 10, 16, 0.55)';
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
    } else {
      const g = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
      g.addColorStop(0, '#1e1f24');
      g.addColorStop(1, '#2b2d31');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
    }

    // Left fade so the text stays readable on bright banners
    const fade = ctx.createLinearGradient(0, 0, WIDTH, 0);
    fade.addColorStop(0, 'rgba(0,0,0,0.45)');
    fade.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.restore();

    // Avatar
    const avatarSize = 170;
    const ax = 45;
    const ay = (HEIGHT - avatarSize) / 2;
    const cx = ax + avatarSize / 2;
    const cy = ay + avatarSize / 2;

    ctx.beginPath();
    ctx.arc(cx, cy, avatarSize / 2 + 7, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();

    try {
      const avatar = await fetchImage(
        member.displayAvatarURL({ extension: 'png', size: 256, forceStatic: true }),
      );
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, avatarSize / 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(avatar, ax, ay, avatarSize, avatarSize);
      ctx.restore();
    } catch {
      ctx.beginPath();
      ctx.arc(cx, cy, avatarSize / 2, 0, Math.PI * 2);
      ctx.fillStyle = '#5865F2';
      ctx.fill();
    }

    // Text
    const tx = ax + avatarSize + 45;
    const maxTextWidth = WIDTH - tx - 40;
    ctx.fillStyle = '#ffffff';
    ctx.textBaseline = 'alphabetic';
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 8;

    ctx.font = `72px ${FONT}`;
    ctx.fillText('Level-up!', tx, earnedRole ? 118 : 135, maxTextWidth);

    ctx.font = `42px ${FONT}`;
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fillText(`${oldLevel}  •  ${newLevel}`, tx + 4, earnedRole ? 172 : 192, maxTextWidth);

    // Role earned pill
    if (earnedRole) {
      ctx.shadowBlur = 0;
      ctx.font = `24px ${FONT}`;
      const label = `+ ${earnedRole.name}`;
      const pw = Math.min(ctx.measureText(label).width + 36, maxTextWidth);
      roundRect(ctx, tx, 192, pw, 42, 21);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillText(label, tx + 18, 221, maxTextWidth - 36);
    }

    const buffer = await canvas.encode('png');
    return new AttachmentBuilder(buffer, { name: 'level-up.png' });
  } catch (error) {
    logger.error('Failed to create level-up card:', error);
    return null;
  }
}
