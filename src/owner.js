import { telegram } from "./telegram.js";
import { checkTarget, executeAction } from "./moderation.js";

export function ownerRevision(m, bot) {
  if (!bot.owner_id || m.from?.id !== bot.owner_id || m.from.is_bot || m.sender_chat ||
      m.forward_origin || m.via_bot || m.sender_business_bot || m.is_automatic_forward) return null;
  return bot.revision;
}

// Match the entire command. Never infer a target from names, quotes or chat history.
function parseCommand(text) {
  const slash = text.match(/^\/(ban|mute|delete)(?:@(\w+))?(?:\s+([1-9]\d{0,15}))?$/i);
  if (slash) return { action: slash[1].toLowerCase(), bot: slash[2], id: Number(slash[3]) || null };
  const natural = text.match(/^(?:@(\w+)[\s，,]+)?(?:tolong\s+|mohon\s+)?(?:bantu(?:\s+saya)?\s+)?(ban|blokir|mute|bisukan|hapus|delete)(?:\s+(dia|orang ini|pengguna ini|pesan ini))?[。！!.]?$/i);
  if (!natural) return null;
  const target = natural[3];
  const action = { ban: "ban", blokir: "ban", mute: "mute", bisukan: "mute", hapus: "delete", delete: "delete" }[natural[2].toLowerCase()];
  if (target && (action === "delete") !== (target.toLowerCase() === "pesan ini")) return null;
  return { action, bot: natural[1] };
}

async function reply(env, m, text) {
  await telegram(env, "sendMessage", {
    chat_id: m.chat.id, message_thread_id: m.is_topic_message ? m.message_thread_id : undefined,
    reply_parameters: { message_id: m.message_id, allow_sending_without_reply: true }, text,
  });
  return true;
}

export async function ownerCommand(env, m, bot, revision) {
  if (!m.text || !m.from || m.from.is_bot || m.sender_chat) return false;
  const text = m.text.trim();
  if (m.chat.type === "private" && text === "/muse_id") {
    return reply(env, m, "ID pengguna Telegram kamu adalah " + m.from.id +
      (revision == null ? ", saat ini belum mendapat hak perintah global." : ", sudah terhubung sebagai akun dengan hak tertinggi global."));
  }
  if (revision == null || !["group", "supergroup"].includes(m.chat.type)) return false;
  const command = parseCommand(text);
  if (!command) return false;
  if (command.bot && command.bot.toLowerCase() !== bot.username) return true;
  if (m.date < Date.now() / 1000 - 600) return true;

  const { action, id } = command;
  const target = m.reply_to_message;
  const user_id = id ?? target?.from?.id;
  const chat_id = m.chat.id;
  if (id && (target || m.external_reply || action === "delete")) {
    return reply(env, m, "Pilih satu cara saja untuk menentukan target. Untuk menghapus pesan, balas langsung pesan tersebut.");
  }
  if (!Number.isSafeInteger(user_id) || user_id <= 0 || user_id === m.from.id ||
      (!id && (!target?.message_id || target.sender_chat || target.from.is_bot ||
        (target.chat && target.chat.id !== chat_id)))) {
    return reply(env, m, "Balas langsung pesan anggota biasa di grup ini, lalu kirim /ban, /mute, atau /delete.");
  }
  if (action === "mute" && m.chat.type !== "supergroup") return reply(env, m, "Fitur bisukan (mute) hanya didukung di supergrup.");
  try {
    await checkTarget(env, { chat_id, bot_id: bot.id, type: m.chat.type }, action, user_id);
  } catch (error) {
    const messages = {
      missing_admin_right: "Bot tidak punya hak admin grup yang diperlukan.",
      protected_member: "Hanya anggota biasa yang bisa ditindak; pemilik grup, admin, bot, atau anggota yang sudah dibatasi tidak bisa.",
    };
    return reply(env, m, messages[error.message] || "Tidak bisa memverifikasi hak grup atau anggota target, jadi tidak dijalankan.");
  }

  // One reservation per command across all bots, conditional on the same owner binding.
  const message_id = target?.message_id ?? null;
  const reserved = await env.DB.prepare(`INSERT INTO moderation_log
    (chat_id,message_id,user_id,muse_name,action,reason,actor_id,target_message_id)
    SELECT ?,?,?,?,?, 'Perintah langsung akun global',owner_id,? FROM bridge_settings WHERE owner_id=? AND revision=?
    ON CONFLICT(chat_id,message_id) DO NOTHING`)
    .bind(chat_id, m.message_id, user_id, "@" + bot.username, action, message_id, m.from.id, revision).run();
  if (!reserved.meta.changes) return true;
  const result = await executeAction(env, { chat_id, message_id, user_id, action, log_id: m.message_id });
  const success = { delete: "Pesan target sudah dihapus.", ban: "Anggota target sudah diblokir.", mute: "Anggota target sudah dibisukan selama 1 jam." };
  return reply(env, m, { success: success[action], failed: "Telegram menolak tindakan tersebut.", unknown: "Hasilnya belum terkonfirmasi, periksa di grup." }[result]);
}
